import Event from '../models/Event.js';
import Registration from '../models/Registration.js';

// @desc    Get all events with search, filter, and sorting
// @route   GET /api/events
// @access  Public (Optionally includes user registration status)
export const getEvents = async (req, res, next) => {
  try {
    const {
      search,
      category,
      status = 'all',
      timeFrame = 'all', // 'upcoming', 'past', 'all'
      sortBy = 'date-asc',
      page = 1,
      limit = 20
    } = req.query;

    const query = {};

    // 1. Category Filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // 2. Status Filter
    if (status && status !== 'all') {
      query.status = status;
    } else {
      // By default show published events for public, or unless admin requests
      query.status = { $in: ['published', 'completed'] };
    }

    // 3. Time Frame Filter
    const now = new Date();
    if (timeFrame === 'upcoming') {
      query.date = { $gte: now };
    } else if (timeFrame === 'past') {
      query.date = { $lt: now };
    }

    // 4. Keyword Search (title, description, organizer, venue, tags)
    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { organizer: searchRegex },
        { venue: searchRegex },
        { tags: searchRegex }
      ];
    }

    // 5. Sorting
    let sortOptions = { date: 1 };
    if (sortBy === 'date-desc') {
      sortOptions = { date: -1 };
    } else if (sortBy === 'popularity') {
      sortOptions = { registeredCount: -1 };
    } else if (sortBy === 'newest') {
      sortOptions = { createdAt: -1 };
    } else if (sortBy === 'capacity') {
      sortOptions = { capacity: -1 };
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const totalEvents = await Event.countDocuments(query);
    const events = await Event.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum)
      .populate('createdBy', 'name email');

    // If a user is logged in, attach their registration status for each event
    let userRegistrationsMap = {};
    if (req.user) {
      const userRegistrations = await Registration.find({
        user: req.user._id,
        status: 'registered'
      }).select('event ticketId');

      userRegistrations.forEach((reg) => {
        userRegistrationsMap[reg.event.toString()] = reg.ticketId;
      });
    }

    const enhancedEvents = events.map((event) => {
      const eventObj = event.toObject({ virtuals: true });
      eventObj.isUserRegistered = Boolean(userRegistrationsMap[event._id.toString()]);
      eventObj.userTicketId = userRegistrationsMap[event._id.toString()] || null;
      return eventObj;
    });

    res.status(200).json({
      success: true,
      count: enhancedEvents.length,
      total: totalEvents,
      page: pageNum,
      totalPages: Math.ceil(totalEvents / limitNum),
      events: enhancedEvents
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single event details by ID
// @route   GET /api/events/:id
// @access  Public
export const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate({
        path: 'bannerAsset',
        match: { status: 'active' },
        select: 'originalName mimeType size category visibility status createdAt'
      })
      .populate({
        path: 'resources',
        match: { status: 'active' },
        select: 'originalName mimeType size category visibility status createdAt'
      });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.'
      });
    }

    const eventObj = event.toObject({ virtuals: true });
    // Hide staff-only resources from non-staff viewers
    const isStaffViewer = req.user && (req.user.role === 'organizer' || req.user.role === 'admin');
    if (!isStaffViewer && Array.isArray(eventObj.resources)) {
      eventObj.resources = eventObj.resources.filter((r) => r && r.visibility !== 'staff-only');
    }

    // Check user registration status
    if (req.user) {
      const registration = await Registration.findOne({
        user: req.user._id,
        event: event._id,
        status: 'registered'
      });

      eventObj.isUserRegistered = Boolean(registration);
      eventObj.userRegistration = registration || null;
    } else {
      eventObj.isUserRegistered = false;
      eventObj.userRegistration = null;
    }

    res.status(200).json({
      success: true,
      event: eventObj
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new event
// @route   POST /api/events
// @access  Private (Admin / Organizer)
export const createEvent = async (req, res, next) => {
  try {
    const {
      title,
      description,
      shortDescription,
      category,
      organizer,
      organizerContact,
      venue,
      date,
      startTime,
      endTime,
      capacity,
      bannerUrl,
      bannerAsset,
      resources,
      registrationDeadline,
      tags,
      prizes,
      rules,
      scheduleHighlights,
      featured,
      status
    } = req.body;

    if (!title || !description || !category || !organizer || !venue || !date || !startTime || !endTime || !capacity || !registrationDeadline) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all mandatory event fields.'
      });
    }

    if (Number(capacity) < 1) {
      return res.status(400).json({
        success: false,
        message: 'Event capacity must be at least 1.'
      });
    }

    const parsedEventDate = new Date(date);
    const parsedDeadline = new Date(registrationDeadline);

    if (parsedDeadline > parsedEventDate) {
      return res.status(400).json({
        success: false,
        message: 'Registration deadline cannot be after the event date.'
      });
    }

    const newEvent = await Event.create({
      title: title.trim(),
      description: description.trim(),
      shortDescription: shortDescription?.trim() || description.substring(0, 180),
      category,
      organizer: organizer.trim(),
      organizerContact: organizerContact?.trim() || 'events@nsut.ac.in',
      venue: venue.trim(),
      date: parsedEventDate,
      startTime: startTime.trim(),
      endTime: endTime.trim(),
      capacity: Number(capacity),
      registeredCount: 0,
      bannerUrl: bannerUrl || '',
      bannerAsset: bannerAsset || null,
      resources: Array.isArray(resources) ? resources : [],
      registrationDeadline: parsedDeadline,
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()) : []),
      prizes: prizes?.trim() || '',
      rules: Array.isArray(rules) ? rules : (rules ? rules.split('\n').filter(Boolean) : []),
      scheduleHighlights: scheduleHighlights || [],
      featured: Boolean(featured),
      status: status || 'published',
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Event created successfully!',
      event: newEvent
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing event
// @route   PUT /api/events/:id
// @access  Private (Admin / Organizer)
export const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.'
      });
    }

    // If changing capacity, ensure it cannot be lower than existing registered count
    if (req.body.capacity !== undefined) {
      const newCapacity = Number(req.body.capacity);
      if (newCapacity < event.registeredCount) {
        return res.status(400).json({
          success: false,
          message: `New capacity (${newCapacity}) cannot be less than current active registrations (${event.registeredCount}).`
        });
      }
      event.capacity = newCapacity;
    }

    // Update fields
    const fieldsToUpdate = [
      'title',
      'description',
      'shortDescription',
      'category',
      'organizer',
      'organizerContact',
      'venue',
      'startTime',
      'endTime',
      'bannerUrl',
      'bannerAsset',
      'resources',
      'prizes',
      'featured',
      'status'
    ];

    fieldsToUpdate.forEach((field) => {
      if (req.body[field] !== undefined) {
        event[field] = req.body[field];
      }
    });

    if (req.body.date) {
      event.date = new Date(req.body.date);
    }

    if (req.body.registrationDeadline) {
      event.registrationDeadline = new Date(req.body.registrationDeadline);
    }

    if (req.body.tags) {
      event.tags = Array.isArray(req.body.tags)
        ? req.body.tags
        : req.body.tags.split(',').map((t) => t.trim());
    }

    if (req.body.rules) {
      event.rules = Array.isArray(req.body.rules)
        ? req.body.rules
        : req.body.rules.split('\n').filter(Boolean);
    }

    if (req.body.scheduleHighlights) {
      event.scheduleHighlights = req.body.scheduleHighlights;
    }

    await event.save();

    res.status(200).json({
      success: true,
      message: 'Event updated successfully!',
      event: event.toObject({ virtuals: true })
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Private (Admin / Organizer)
export const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.'
      });
    }

    // Clean up related registrations
    await Registration.deleteMany({ event: event._id });

    // Delete event
    await Event.findByIdAndDelete(event._id);

    res.status(200).json({
      success: true,
      message: 'Event and all associated registrations removed successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get featured events for homepage
// @route   GET /api/events/featured
// @access  Public
export const getFeaturedEvents = async (req, res, next) => {
  try {
    const events = await Event.find({
      status: 'published',
      date: { $gte: new Date() }
    })
      .sort({ featured: -1, registeredCount: -1, date: 1 })
      .limit(6);

    res.status(200).json({
      success: true,
      events
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get category summary counts
// @route   GET /api/events/categories/summary
// @access  Public
export const getCategoriesSummary = async (req, res, next) => {
  try {
    const categories = [
      'Hackathon',
      'Workshop',
      'Technical',
      'Cultural',
      'Sports',
      'Seminar',
      'Competition'
    ];

    const counts = await Event.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    const countMap = {};
    counts.forEach((item) => {
      countMap[item._id] = item.count;
    });

    const summary = categories.map((cat) => ({
      name: cat,
      count: countMap[cat] || 0
    }));

    res.status(200).json({
      success: true,
      categories: summary
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get schedule timeline grouped by date
// @route   GET /api/events/schedule/timeline
// @access  Public
export const getScheduleTimeline = async (req, res, next) => {
  try {
    const events = await Event.find({ status: { $in: ['published', 'completed'] } })
      .sort({ date: 1, startTime: 1 })
      .select('title category organizer venue date startTime endTime capacity registeredCount bannerUrl status');

    // Group by formatted date
    const grouped = {};
    events.forEach((event) => {
      const dateStr = new Date(event.date).toISOString().split('T')[0];
      if (!grouped[dateStr]) {
        grouped[dateStr] = {
          date: event.date,
          dateString: dateStr,
          events: []
        };
      }
      grouped[dateStr].events.push(event);
    });

    const scheduleTimeline = Object.values(grouped);

    res.status(200).json({
      success: true,
      schedule: scheduleTimeline
    });
  } catch (error) {
    next(error);
  }
};
