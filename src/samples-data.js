// Written by Claude Sonnet 5.6 and saved, so the samples work without Rovo. Made by dev/make-samples.mjs, dev/add-samples.mjs, dev/add-hard.mjs and dev/add-real.mjs.
export const TABLES = {
 "booking": {
  "text": "Let guests cancel a booking.",
  "table": {
   "can_play": true,
   "actor": "guest",
   "action": "Cancel booking",
   "facts": {
    "hours_before": "hours left before the booking starts",
    "paid": "pounds the guest already paid"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Maya paid £80 and cancels 2 hours before the booking starts.",
     "facts": {
      "hours_before": 2,
      "paid": 80
     }
    },
    {
     "id": "s2",
     "text": "Tom paid £80 and cancels 30 hours before the booking starts.",
     "facts": {
      "hours_before": 30,
      "paid": 80
     }
    },
    {
     "id": "s3",
     "text": "Ana paid nothing and cancels 3 hours before the booking starts.",
     "facts": {
      "hours_before": 3,
      "paid": 0
     }
    },
    {
     "id": "s4",
     "text": "Jay paid £50 and cancels 10 days, or 240 hours, ahead.",
     "facts": {
      "hours_before": 240,
      "paid": 50
     }
    },
    {
     "id": "s5",
     "text": "Lee paid nothing and cancels 5 days, or 120 hours, ahead.",
     "facts": {
      "hours_before": 120,
      "paid": 0
     }
    },
    {
     "id": "s6",
     "text": "Priya paid £60 and cancels 22 hours before the booking starts.",
     "facts": {
      "hours_before": 22,
      "paid": 60
     }
    },
    {
     "id": "s7",
     "text": "Alex paid £40 and cancels 47 hours before the booking starts.",
     "facts": {
      "hours_before": 47,
      "paid": 40
     }
    }
   ],
   "results": {
    "cancelled": "whether the booking is cancelled",
    "refund": "how much of the payment comes back: all, half, none"
   },
   "lines": [
    {
     "quote": "Let guests cancel a booking.",
     "check": {
      "if": [
       [
        "hours_before",
        ">=",
        120
       ]
      ],
      "then": [
       "cancelled",
       "=",
       true
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "Cancel any time, full refund",
     "rules": [
      {
       "if": [],
       "then": {
        "cancelled": true,
        "refund": "all"
       },
       "say": "Cancelled. Anything paid comes back.",
       "means": "Guests can cancel at any time before the start and get all their money back."
      }
     ]
    },
    {
     "id": "B",
     "name": "Closes 24 hours before",
     "rules": [
      {
       "if": [
        [
         "hours_before",
         "<",
         24
        ]
       ],
       "then": {
        "cancelled": false,
        "refund": "none"
       },
       "say": "Too late to cancel. Please call us.",
       "means": "Guests cannot cancel in the last 24 hours before the booking."
      },
      {
       "if": [],
       "then": {
        "cancelled": true,
        "refund": "all"
       },
       "say": "Cancelled. Anything paid comes back.",
       "means": "Up to 24 hours before, guests can cancel and get all their money back."
      }
     ]
    },
    {
     "id": "C",
     "name": "Late cancel loses the money",
     "rules": [
      {
       "if": [
        [
         "hours_before",
         "<",
         48
        ],
        [
         "paid",
         ">",
         0
        ]
       ],
       "then": {
        "cancelled": true,
        "refund": "none"
       },
       "say": "Cancelled. Your £{paid} is not refunded.",
       "means": "Guests can always cancel, but within 48 hours of the start they lose what they paid."
      },
      {
       "if": [],
       "then": {
        "cancelled": true,
        "refund": "all"
       },
       "say": "Cancelled. Anything paid comes back.",
       "means": "With 48 hours or more notice, guests get all their money back."
      }
     ]
    },
    {
     "id": "D",
     "name": "Late cancel gets half back",
     "rules": [
      {
       "if": [
        [
         "hours_before",
         "<",
         24
        ],
        [
         "paid",
         ">",
         0
        ]
       ],
       "then": {
        "cancelled": true,
        "refund": "half"
       },
       "say": "Cancelled. Half of your £{paid} comes back.",
       "means": "Guests can always cancel, but in the last 24 hours only half the money comes back."
      },
      {
       "if": [],
       "then": {
        "cancelled": true,
        "refund": "all"
       },
       "say": "Cancelled. Anything paid comes back.",
       "means": "With 24 hours or more notice, guests get all their money back."
      }
     ]
    }
   ]
  }
 },
 "classes": {
  "text": "Please stop the class booking app letting people book two spin classes at the same time, it's driving us mad.",
  "table": {
   "can_play": true,
   "actor": "member",
   "action": "Book spin class",
   "facts": {
    "minutes_overlap": "minutes the new class clashes with the spin class already held",
    "same_start": "both classes start at the same moment",
    "first_status": "the earlier spin class is booked, waitlist or none"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Priya has a 6:00 spin class and tries to book another 45-minute spin class at 6:00.",
     "facts": {
      "minutes_overlap": 45,
      "same_start": true,
      "first_status": "booked"
     }
    },
    {
     "id": "s2",
     "text": "Tom has spin from 6:00 to 6:45 and tries to book one starting at 6:30.",
     "facts": {
      "minutes_overlap": 15,
      "same_start": false,
      "first_status": "booked"
     }
    },
    {
     "id": "s3",
     "text": "Ana is on the waitlist for 6:00 spin and books another 45-minute class at 6:00.",
     "facts": {
      "minutes_overlap": 45,
      "same_start": true,
      "first_status": "waitlist"
     }
    },
    {
     "id": "s4",
     "text": "Ben has spin from 6:00 to 6:45 and books the next one at 6:45.",
     "facts": {
      "minutes_overlap": 0,
      "same_start": false,
      "first_status": "booked"
     }
    },
    {
     "id": "s5",
     "text": "Mia has no spin class today and books the 7:00 one.",
     "facts": {
      "minutes_overlap": 0,
      "same_start": false,
      "first_status": "none"
     }
    }
   ],
   "results": {
    "new_booking": "whether the new class is booked",
    "old_booking": "the earlier one is kept, cancelled or none",
    "holds_both": "member ends up with two booked places at clashing times"
   },
   "lines": [
    {
     "quote": "stop the class booking app letting people book two spin classes at the same time",
     "check": {
      "if": [
       [
        "first_status",
        "=",
        "booked"
       ],
       [
        "same_start",
        "=",
        true
       ]
      ],
      "then": [
       "holds_both",
       "=",
       false
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "Refuse any overlapping class",
     "rules": [
      {
       "if": [
        [
         "first_status",
         "=",
         "booked"
        ],
        [
         "minutes_overlap",
         ">",
         0
        ]
       ],
       "then": {
        "new_booking": false,
        "old_booking": "kept",
        "holds_both": false
       },
       "say": "Not booked: clashes with your other class",
       "means": "A member cannot book a spin class that overlaps one they have booked; waitlist places do not count."
      },
      {
       "if": [
        [
         "first_status",
         "=",
         "none"
        ]
       ],
       "then": {
        "new_booking": true,
        "old_booking": "none",
        "holds_both": false
       },
       "say": "Booked",
       "means": "A first booking goes through."
      },
      {
       "if": [],
       "then": {
        "new_booking": true,
        "old_booking": "kept",
        "holds_both": false
       },
       "say": "Booked",
       "means": "Classes that do not clash with a booked one can be booked."
      }
     ]
    },
    {
     "id": "B",
     "name": "Refuse only identical start times",
     "rules": [
      {
       "if": [
        [
         "first_status",
         "=",
         "booked"
        ],
        [
         "same_start",
         "=",
         true
        ]
       ],
       "then": {
        "new_booking": false,
        "old_booking": "kept",
        "holds_both": false
       },
       "say": "Not booked: you have a class then",
       "means": "Only a second spin class with the very same start time is refused."
      },
      {
       "if": [
        [
         "first_status",
         "=",
         "booked"
        ],
        [
         "minutes_overlap",
         ">",
         0
        ]
       ],
       "then": {
        "new_booking": true,
        "old_booking": "kept",
        "holds_both": true
       },
       "say": "Booked",
       "means": "Classes that start at different times are allowed even if they overlap."
      },
      {
       "if": [
        [
         "first_status",
         "=",
         "none"
        ]
       ],
       "then": {
        "new_booking": true,
        "old_booking": "none",
        "holds_both": false
       },
       "say": "Booked",
       "means": "A first booking goes through."
      },
      {
       "if": [],
       "then": {
        "new_booking": true,
        "old_booking": "kept",
        "holds_both": false
       },
       "say": "Booked",
       "means": "Other bookings go through."
      }
     ]
    },
    {
     "id": "C",
     "name": "New booking replaces the old",
     "rules": [
      {
       "if": [
        [
         "first_status",
         "=",
         "booked"
        ],
        [
         "minutes_overlap",
         ">",
         0
        ]
       ],
       "then": {
        "new_booking": true,
        "old_booking": "cancelled",
        "holds_both": false
       },
       "say": "Booked; your clashing class was cancelled",
       "means": "Booking a clashing spin class moves the member to it and frees the old place."
      },
      {
       "if": [
        [
         "first_status",
         "=",
         "none"
        ]
       ],
       "then": {
        "new_booking": true,
        "old_booking": "none",
        "holds_both": false
       },
       "say": "Booked",
       "means": "A first booking goes through."
      },
      {
       "if": [],
       "then": {
        "new_booking": true,
        "old_booking": "kept",
        "holds_both": false
       },
       "say": "Booked",
       "means": "Classes that do not clash are both kept."
      }
     ]
    },
    {
     "id": "D",
     "name": "Waitlist places count too",
     "rules": [
      {
       "if": [
        [
         "first_status",
         "!=",
         "none"
        ],
        [
         "minutes_overlap",
         ">",
         0
        ]
       ],
       "then": {
        "new_booking": false,
        "old_booking": "kept",
        "holds_both": false
       },
       "say": "Not booked: you are already down then",
       "means": "A booked or waitlisted spin class blocks any other spin class that overlaps it."
      },
      {
       "if": [
        [
         "first_status",
         "=",
         "none"
        ]
       ],
       "then": {
        "new_booking": true,
        "old_booking": "none",
        "holds_both": false
       },
       "say": "Booked",
       "means": "A first booking goes through."
      },
      {
       "if": [],
       "then": {
        "new_booking": true,
        "old_booking": "kept",
        "holds_both": false
       },
       "say": "Booked",
       "means": "Classes that do not clash can be booked."
      }
     ]
    }
   ]
  }
 },
 "basket": {
  "text": "Can the basket remember what people put in it if they close the page? We're losing sales.",
  "table": {
   "can_play": true,
   "actor": "Shopper",
   "action": "Come back",
   "facts": {
    "days_away": "full days since the page was closed",
    "same_device": "comes back on the same phone or computer",
    "signed_in": "the shopper has an account and is signed in"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Maya, without an account, returns on the same laptop after 10 days.",
     "facts": {
      "days_away": 10,
      "same_device": true,
      "signed_in": false
     }
    },
    {
     "id": "s2",
     "text": "Jay filled a basket on his laptop, signs in on his phone 2 days later.",
     "facts": {
      "days_away": 2,
      "same_device": false,
      "signed_in": true
     }
    },
    {
     "id": "s3",
     "text": "Jo, signed in, returns on the same computer after 45 days.",
     "facts": {
      "days_away": 45,
      "same_device": true,
      "signed_in": true
     }
    },
    {
     "id": "s4",
     "text": "Ben, without an account, closes the page and reopens it 1 hour later.",
     "facts": {
      "days_away": 0,
      "same_device": true,
      "signed_in": false
     }
    },
    {
     "id": "s5",
     "text": "Kim, without an account, looks on a different phone 1 day later.",
     "facts": {
      "days_away": 1,
      "same_device": false,
      "signed_in": false
     }
    },
    {
     "id": "s6",
     "text": "Ola, without an account, returns on the same phone after 3 days.",
     "facts": {
      "days_away": 3,
      "same_device": true,
      "signed_in": false
     }
    }
   ],
   "results": {
    "basket": "the items are kept, or the basket is empty"
   },
   "lines": [
    {
     "quote": "remember what people put in it if they close the page",
     "check": {
      "if": [
       [
        "same_device",
        "=",
        true
       ],
       [
        "days_away",
        "<=",
        1
       ]
      ],
      "then": [
       "basket",
       "=",
       "kept"
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "Same device for a week",
     "rules": [
      {
       "if": [
        [
         "same_device",
         "=",
         true
        ],
        [
         "days_away",
         "<=",
         7
        ]
       ],
       "then": {
        "basket": "kept"
       },
       "say": "Your items are still here.",
       "means": "The basket is kept for seven days on the same device."
      },
      {
       "if": [],
       "then": {
        "basket": "empty"
       },
       "say": "Your basket is empty.",
       "means": "After seven days, or on another device, the basket is empty."
      }
     ]
    },
    {
     "id": "B",
     "name": "Same device for a month",
     "rules": [
      {
       "if": [
        [
         "same_device",
         "=",
         true
        ],
        [
         "days_away",
         "<=",
         30
        ]
       ],
       "then": {
        "basket": "kept"
       },
       "say": "Your items are still here.",
       "means": "The basket is kept for thirty days on the same device."
      },
      {
       "if": [],
       "then": {
        "basket": "empty"
       },
       "say": "Your basket is empty.",
       "means": "After thirty days, or on another device, the basket is empty."
      }
     ]
    },
    {
     "id": "C",
     "name": "Accounts carry it across devices",
     "rules": [
      {
       "if": [
        [
         "signed_in",
         "=",
         true
        ],
        [
         "days_away",
         "<=",
         90
        ]
       ],
       "then": {
        "basket": "kept"
       },
       "say": "Your items are saved to your account.",
       "means": "A signed-in shopper's basket follows them to any device for ninety days."
      },
      {
       "if": [
        [
         "same_device",
         "=",
         true
        ],
        [
         "days_away",
         "<=",
         7
        ]
       ],
       "then": {
        "basket": "kept"
       },
       "say": "Your items are still here.",
       "means": "Without signing in, the basket is kept seven days on the same device."
      },
      {
       "if": [],
       "then": {
        "basket": "empty"
       },
       "say": "Your basket is empty.",
       "means": "Otherwise the basket is empty."
      }
     ]
    }
   ]
  }
 },
 "painless": {
  "text": "Cancelling should be painless. One tap, any time, and the money comes back.",
  "table": {
   "can_play": true,
   "actor": "guest",
   "action": "Tap Cancel",
   "facts": {
    "hours_before": "hours left before the booking starts (below zero once it has started)",
    "booking_over": "whether the booking has already finished (true or false)",
    "paid": "pounds the guest already paid"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Priya paid £40 and taps Cancel one hour after her two-hour booking started.",
     "facts": {
      "hours_before": -1,
      "booking_over": false,
      "paid": 40
     }
    },
    {
     "id": "s2",
     "text": "Tom missed his £60 booking and taps Cancel a day after it finished.",
     "facts": {
      "hours_before": -26,
      "booking_over": true,
      "paid": 60
     }
    },
    {
     "id": "s3",
     "text": "Aisha paid £80 and taps Cancel half an hour before the start.",
     "facts": {
      "hours_before": 0.5,
      "booking_over": false,
      "paid": 80
     }
    },
    {
     "id": "s4",
     "text": "Ben paid £30 and taps Cancel three days before the start.",
     "facts": {
      "hours_before": 72,
      "booking_over": false,
      "paid": 30
     }
    },
    {
     "id": "s5",
     "text": "Mei's thumb slips onto Cancel for her £50 booking, five hours before it starts.",
     "facts": {
      "hours_before": 5,
      "booking_over": false,
      "paid": 50
     }
    }
   ],
   "results": {
    "cancelled": "whether the booking is cancelled (true or false)",
    "refund": "how much of the payment comes back: all, half, none",
    "money_sent": "when the money is sent back: now, in 10 minutes, never"
   },
   "lines": [
    {
     "quote": "the money comes back",
     "check": {
      "if": [
       [
        "hours_before",
        ">",
        0
       ]
      ],
      "then": [
       "refund",
       "=",
       "all"
      ]
     }
    },
    {
     "quote": "One tap",
     "check": {
      "if": [
       [
        "hours_before",
        ">",
        0
       ]
      ],
      "then": [
       "cancelled",
       "=",
       true
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "Money back even afterwards",
     "rules": [
      {
       "if": [],
       "then": {
        "cancelled": true,
        "refund": "all",
        "money_sent": "now"
       },
       "say": "Cancelled. All £{paid} is on its way.",
       "means": "Guests can cancel and get all their money back even after the booking has finished."
      }
     ]
    },
    {
     "id": "B",
     "name": "Until the booking ends",
     "rules": [
      {
       "if": [
        [
         "booking_over",
         "=",
         true
        ]
       ],
       "then": {
        "cancelled": false,
        "refund": "none",
        "money_sent": "never"
       },
       "say": "This booking is over. Nothing to cancel.",
       "means": "A finished booking cannot be cancelled or refunded."
      },
      {
       "if": [],
       "then": {
        "cancelled": true,
        "refund": "all",
        "money_sent": "now"
       },
       "say": "Cancelled. All £{paid} is on its way.",
       "means": "Guests can cancel for all their money back until the booking finishes, even while it is running."
      }
     ]
    },
    {
     "id": "C",
     "name": "Only before it starts",
     "rules": [
      {
       "if": [
        [
         "hours_before",
         "<=",
         0
        ]
       ],
       "then": {
        "cancelled": false,
        "refund": "none",
        "money_sent": "never"
       },
       "say": "Already started. You can no longer cancel.",
       "means": "Any time means any time before the start; after that there is no cancelling."
      },
      {
       "if": [],
       "then": {
        "cancelled": true,
        "refund": "all",
        "money_sent": "now"
       },
       "say": "Cancelled. All £{paid} is on its way.",
       "means": "Guests can cancel for all their money back right up to the start."
      }
     ]
    },
    {
     "id": "D",
     "name": "Ten minutes to undo",
     "rules": [
      {
       "if": [
        [
         "hours_before",
         "<=",
         0
        ]
       ],
       "then": {
        "cancelled": false,
        "refund": "none",
        "money_sent": "never"
       },
       "say": "Already started. You can no longer cancel.",
       "means": "There is no cancelling once the booking has started."
      },
      {
       "if": [],
       "then": {
        "cancelled": true,
        "refund": "all",
        "money_sent": "in 10 minutes"
       },
       "say": "Cancelled. Undo within 10 minutes.",
       "means": "Before the start, one tap cancels, the guest has 10 minutes to undo, then all the money is sent back."
      }
     ]
    }
   ]
  }
 },
 "mentions": {
  "text": "Extend 'Mentions' to work with groups as well",
  "table": {
   "can_play": true,
   "actor": "page writer",
   "action": "Mention a group",
   "facts": {
    "group_size": "number of people in the group",
    "can_view": "the group member in question may already view the page",
    "writer_in_group": "the writer belongs to the group"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Tara mentions her 8-person team; teammate Sam is not allowed to view the page.",
     "facts": {
      "group_size": 8,
      "can_view": false,
      "writer_in_group": true
     }
    },
    {
     "id": "s2",
     "text": "Hugo mentions the 400-person sales group he belongs to; Ann can view the page.",
     "facts": {
      "group_size": 400,
      "can_view": true,
      "writer_in_group": true
     }
    },
    {
     "id": "s3",
     "text": "Mei, not in finance, mentions the 12-person finance group; Jay can view the page.",
     "facts": {
      "group_size": 12,
      "can_view": true,
      "writer_in_group": false
     }
    },
    {
     "id": "s4",
     "text": "Leo mentions his 6-person design group; Kate can view the page.",
     "facts": {
      "group_size": 6,
      "can_view": true,
      "writer_in_group": true
     }
    },
    {
     "id": "s5",
     "text": "Priya, not in marketing, mentions the 60-person marketing group; Tom is not allowed to view the page.",
     "facts": {
      "group_size": 60,
      "can_view": false,
      "writer_in_group": false
     }
    },
    {
     "id": "s6",
     "text": "Alex mentions the 51-person support group Alex belongs to; Maya can view the page.",
     "facts": {
      "group_size": 51,
      "can_view": true,
      "writer_in_group": true
     }
    }
   ],
   "results": {
    "notified": "the group member gets a notification",
    "gets_access": "the member is newly allowed to view the page",
    "must_confirm": "the writer is asked to confirm first",
    "mention_allowed": "the writer may mention this group"
   },
   "lines": [
    {
     "quote": "Extend 'Mentions' to work with groups as well",
     "check": {
      "if": [
       [
        "group_size",
        "<=",
        50
       ],
       [
        "can_view",
        "=",
        true
       ],
       [
        "writer_in_group",
        "=",
        true
       ]
      ],
      "then": [
       "notified",
       "=",
       true
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "Notify members who can view",
     "rules": [
      {
       "if": [
        [
         "can_view",
         "=",
         false
        ]
       ],
       "then": {
        "notified": false,
        "gets_access": false,
        "must_confirm": false,
        "mention_allowed": true
       },
       "say": "Members without access are not told",
       "means": "A group mention notifies only members who can already view the page."
      },
      {
       "if": [],
       "then": {
        "notified": true,
        "gets_access": false,
        "must_confirm": false,
        "mention_allowed": true
       },
       "say": "Member notified",
       "means": "Anyone can mention any group and its viewers are notified."
      }
     ]
    },
    {
     "id": "B",
     "name": "Mention also gives page access",
     "rules": [
      {
       "if": [
        [
         "can_view",
         "=",
         false
        ]
       ],
       "then": {
        "notified": true,
        "gets_access": true,
        "must_confirm": false,
        "mention_allowed": true
       },
       "say": "Member given access and notified",
       "means": "Mentioning a group lets all its members view the page and notifies them."
      },
      {
       "if": [],
       "then": {
        "notified": true,
        "gets_access": false,
        "must_confirm": false,
        "mention_allowed": true
       },
       "say": "Member notified",
       "means": "Members who can view are simply notified."
      }
     ]
    },
    {
     "id": "C",
     "name": "Confirm before large groups",
     "rules": [
      {
       "if": [
        [
         "group_size",
         ">",
         50
        ],
        [
         "can_view",
         "=",
         false
        ]
       ],
       "then": {
        "notified": false,
        "gets_access": false,
        "must_confirm": true,
        "mention_allowed": true
       },
       "say": "Large group: confirm; no access, not told",
       "means": "Large groups need confirming, and members who cannot view the page are still not notified."
      },
      {
       "if": [
        [
         "group_size",
         ">",
         50
        ],
        [
         "can_view",
         "=",
         true
        ]
       ],
       "then": {
        "notified": true,
        "gets_access": false,
        "must_confirm": true,
        "mention_allowed": true
       },
       "say": "Notify all {group_size} people? Confirm",
       "means": "Mentioning more than 50 people asks the writer to confirm before notifying."
      },
      {
       "if": [
        [
         "can_view",
         "=",
         false
        ]
       ],
       "then": {
        "notified": false,
        "gets_access": false,
        "must_confirm": false,
        "mention_allowed": true
       },
       "say": "Members without access are not told",
       "means": "People who cannot view the page are not notified."
      },
      {
       "if": [],
       "then": {
        "notified": true,
        "gets_access": false,
        "must_confirm": false,
        "mention_allowed": true
       },
       "say": "Member notified",
       "means": "Small groups are notified straight away."
      }
     ]
    },
    {
     "id": "D",
     "name": "Only mention your own groups",
     "rules": [
      {
       "if": [
        [
         "writer_in_group",
         "=",
         false
        ]
       ],
       "then": {
        "notified": false,
        "gets_access": false,
        "must_confirm": false,
        "mention_allowed": false
       },
       "say": "You can only mention your groups",
       "means": "People can mention only groups they belong to."
      },
      {
       "if": [
        [
         "can_view",
         "=",
         false
        ]
       ],
       "then": {
        "notified": false,
        "gets_access": false,
        "must_confirm": false,
        "mention_allowed": true
       },
       "say": "Members without access are not told",
       "means": "People who cannot view the page are not notified."
      },
      {
       "if": [],
       "then": {
        "notified": true,
        "gets_access": false,
        "must_confirm": false,
        "mention_allowed": true
       },
       "say": "Member notified",
       "means": "Members of your own group who can view are notified."
      }
     ]
    }
   ]
  }
 },
 "checkin": {
  "text": "Guests keep turning up early at the cottage. Can the booking email say check-in is from 4pm, in big letters at the top?",
  "table": {
   "can_play": false,
   "why_not": "It only changes wording and layout in an email, the same for every booking.",
   "actor": "",
   "action": "",
   "facts": {},
   "situations": [],
   "results": {},
   "lines": [],
   "readings": []
  }
 },
 "lock": {
  "text": "Lock the account after too many wrong passwords.",
  "table": {
   "can_play": true,
   "actor": "Account holder",
   "action": "Enter wrong password",
   "facts": {
    "wrong_recent": "wrong passwords in a row in the last 15 minutes, counting this one",
    "wrong_row": "wrong passwords since the last successful sign-in, counting this one",
    "known_device": "true if this device has signed in to the account before"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Maya mistypes her password 6 times in ten minutes on her own laptop.",
     "facts": {
      "wrong_recent": 6,
      "wrong_row": 6,
      "known_device": true
     }
    },
    {
     "id": "s2",
     "text": "Tom gets his password wrong 4 times on a brand new phone.",
     "facts": {
      "wrong_recent": 4,
      "wrong_row": 4,
      "known_device": false
     }
    },
    {
     "id": "s3",
     "text": "Jay has mistyped once a day on his computer; today makes 6 without signing in.",
     "facts": {
      "wrong_recent": 1,
      "wrong_row": 6,
      "known_device": true
     }
    },
    {
     "id": "s4",
     "text": "A stranger's computer tries 12 wrong passwords on Priya's account in five minutes.",
     "facts": {
      "wrong_recent": 12,
      "wrong_row": 12,
      "known_device": false
     }
    },
    {
     "id": "s5",
     "text": "Sam types the wrong password 2 times on their usual phone.",
     "facts": {
      "wrong_recent": 2,
      "wrong_row": 2,
      "known_device": true
     }
    }
   ],
   "results": {
    "lock": "whether the account is locked and how it opens again"
   },
   "lines": [],
   "readings": [
    {
     "id": "A",
     "name": "Short pause after 5 tries",
     "rules": [
      {
       "if": [
        [
         "wrong_recent",
         ">=",
         5
        ]
       ],
       "then": {
        "lock": "15 minutes"
       },
       "say": "Locked for 15 minutes.",
       "means": "Five wrong passwords within 15 minutes lock the account for 15 minutes."
      },
      {
       "if": [],
       "then": {
        "lock": "none"
       },
       "say": "Wrong password. Try again.",
       "means": "Fewer than five wrong passwords within 15 minutes do not lock the account."
      }
     ]
    },
    {
     "id": "B",
     "name": "Email reset after 5 tries",
     "rules": [
      {
       "if": [
        [
         "wrong_row",
         ">=",
         5
        ]
       ],
       "then": {
        "lock": "email reset"
       },
       "say": "Locked. Reset your password by email.",
       "means": "Five wrong passwords since the last sign-in, however far apart, lock the account until it is reset by email."
      },
      {
       "if": [],
       "then": {
        "lock": "none"
       },
       "say": "Wrong password. Try again.",
       "means": "Fewer than five wrong passwords since the last sign-in do not lock the account."
      }
     ]
    },
    {
     "id": "C",
     "name": "Call support after 10 tries",
     "rules": [
      {
       "if": [
        [
         "wrong_row",
         ">=",
         10
        ]
       ],
       "then": {
        "lock": "call support"
       },
       "say": "Locked. Call support to open it.",
       "means": "Ten wrong passwords since the last sign-in lock the account until support opens it."
      },
      {
       "if": [],
       "then": {
        "lock": "none"
       },
       "say": "Wrong password. Try again.",
       "means": "Fewer than ten wrong passwords since the last sign-in do not lock the account."
      }
     ]
    },
    {
     "id": "D",
     "name": "Stricter on unfamiliar devices",
     "rules": [
      {
       "if": [
        [
         "known_device",
         "=",
         false
        ],
        [
         "wrong_recent",
         ">=",
         3
        ]
       ],
       "then": {
        "lock": "30 minutes"
       },
       "say": "Locked for 30 minutes.",
       "means": "Three wrong passwords within 15 minutes from a new device lock the account for 30 minutes."
      },
      {
       "if": [
        [
         "wrong_recent",
         ">=",
         10
        ]
       ],
       "then": {
        "lock": "30 minutes"
       },
       "say": "Locked for 30 minutes.",
       "means": "Ten wrong passwords within 15 minutes from a familiar device lock the account for 30 minutes."
      },
      {
       "if": [],
       "then": {
        "lock": "none"
       },
       "say": "Wrong password. Try again.",
       "means": "Below those limits the account stays open."
      }
     ]
    }
   ]
  }
 },
 "friday": {
  "text": "No releases on Fridays unless it’s urgent.",
  "table": {
   "can_play": true,
   "actor": "Developer",
   "action": "Press Release",
   "facts": {
    "day": "day of the week",
    "marked_urgent": "true if the person releasing ticked urgent",
    "lead_approved": "true if the team lead said yes",
    "broken_now": "true if something customers use is broken and this fixes it"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Friday: Maya ticks urgent for a new banner her boss wants. Nobody else has approved.",
     "facts": {
      "day": "Friday",
      "marked_urgent": true,
      "lead_approved": false,
      "broken_now": false
     }
    },
    {
     "id": "s2",
     "text": "Friday: checkout is broken. Tom ticks urgent on the fix, but the lead is away.",
     "facts": {
      "day": "Friday",
      "marked_urgent": true,
      "lead_approved": false,
      "broken_now": true
     }
    },
    {
     "id": "s3",
     "text": "Friday: Jay's lead approves his urgent weekend sale discount. Nothing is broken.",
     "facts": {
      "day": "Friday",
      "marked_urgent": true,
      "lead_approved": true,
      "broken_now": false
     }
    },
    {
     "id": "s4",
     "text": "Friday: Priya tries to release a spelling fix without ticking urgent.",
     "facts": {
      "day": "Friday",
      "marked_urgent": false,
      "lead_approved": false,
      "broken_now": false
     }
    },
    {
     "id": "s5",
     "text": "Friday: sign-in is broken. Alex releases the fix but forgets to tick urgent.",
     "facts": {
      "day": "Friday",
      "marked_urgent": false,
      "lead_approved": false,
      "broken_now": true
     }
    },
    {
     "id": "s6",
     "text": "Tuesday: Sam releases a new search page.",
     "facts": {
      "day": "Tuesday",
      "marked_urgent": false,
      "lead_approved": false,
      "broken_now": false
     }
    }
   ],
   "results": {
    "release": "whether the release goes out or is blocked"
   },
   "lines": [
    {
     "quote": "No releases on Fridays unless it’s urgent.",
     "check": {
      "if": [
       [
        "day",
        "=",
        "Friday"
       ],
       [
        "marked_urgent",
        "=",
        false
       ],
       [
        "broken_now",
        "=",
        false
       ]
      ],
      "then": [
       "release",
       "=",
       "blocked"
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "You decide what is urgent",
     "rules": [
      {
       "if": [
        [
         "day",
         "=",
         "Friday"
        ],
        [
         "marked_urgent",
         "=",
         true
        ]
       ],
       "then": {
        "release": "goes out"
       },
       "say": "Urgent release sent.",
       "means": "On Fridays anyone may release by ticking urgent."
      },
      {
       "if": [
        [
         "day",
         "=",
         "Friday"
        ]
       ],
       "then": {
        "release": "blocked"
       },
       "say": "Blocked. It is Friday.",
       "means": "On Fridays a release not ticked urgent is blocked."
      },
      {
       "if": [],
       "then": {
        "release": "goes out"
       },
       "say": "Release sent.",
       "means": "On other days releases go out as usual."
      }
     ]
    },
    {
     "id": "B",
     "name": "Lead must agree it's urgent",
     "rules": [
      {
       "if": [
        [
         "day",
         "=",
         "Friday"
        ],
        [
         "marked_urgent",
         "=",
         true
        ],
        [
         "lead_approved",
         "=",
         true
        ]
       ],
       "then": {
        "release": "goes out"
       },
       "say": "Lead approved. Release sent.",
       "means": "A Friday release needs to be ticked urgent and approved by the team lead."
      },
      {
       "if": [
        [
         "day",
         "=",
         "Friday"
        ]
       ],
       "then": {
        "release": "blocked"
       },
       "say": "Blocked. Friday needs urgent and lead approval.",
       "means": "On Fridays anything without both is blocked."
      },
      {
       "if": [],
       "then": {
        "release": "goes out"
       },
       "say": "Release sent.",
       "means": "On other days releases go out as usual."
      }
     ]
    },
    {
     "id": "C",
     "name": "Only fixes for broken things",
     "rules": [
      {
       "if": [
        [
         "day",
         "=",
         "Friday"
        ],
        [
         "broken_now",
         "=",
         true
        ]
       ],
       "then": {
        "release": "goes out"
       },
       "say": "Emergency fix sent.",
       "means": "Urgent means it fixes something customers use that is broken right now."
      },
      {
       "if": [
        [
         "day",
         "=",
         "Friday"
        ]
       ],
       "then": {
        "release": "blocked"
       },
       "say": "Blocked. Nothing is broken.",
       "means": "On Fridays anything that does not fix a breakage is blocked."
      },
      {
       "if": [],
       "then": {
        "release": "goes out"
       },
       "say": "Release sent.",
       "means": "On other days releases go out as usual."
      }
     ]
    }
   ]
  }
 },
 "review": {
  "text": "Nudge the reviewer when a pull request has been waiting too long.",
  "table": {
   "can_play": true,
   "actor": "Reminder",
   "action": "Check waiting review",
   "facts": {
    "hours_waiting": "all hours since the review was asked for",
    "work_hours": "working hours since the review was asked for",
    "quiet_hours": "all hours since the reviewer last did anything on it, or since being asked",
    "weekend": "true if it is Saturday or Sunday now"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Maya asked Tom for review Friday at 5pm. It is Saturday, 25 hours later.",
     "facts": {
      "hours_waiting": 25,
      "work_hours": 1,
      "quiet_hours": 25,
      "weekend": true
     }
    },
    {
     "id": "s2",
     "text": "Jay asked Priya 26 hours ago, 10 of them working hours. No reply yet.",
     "facts": {
      "hours_waiting": 26,
      "work_hours": 10,
      "quiet_hours": 26,
      "weekend": false
     }
    },
    {
     "id": "s3",
     "text": "Sam asked Alex 80 hours ago. Alex left a comment 5 hours ago, unfinished.",
     "facts": {
      "hours_waiting": 80,
      "work_hours": 24,
      "quiet_hours": 5,
      "weekend": false
     }
    },
    {
     "id": "s4",
     "text": "Tom asked Maya 96 hours ago, 30 working hours. Maya has not replied.",
     "facts": {
      "hours_waiting": 96,
      "work_hours": 30,
      "quiet_hours": 96,
      "weekend": false
     }
    },
    {
     "id": "s5",
     "text": "Priya asked Jay for a review 3 hours ago on a Wednesday.",
     "facts": {
      "hours_waiting": 3,
      "work_hours": 3,
      "quiet_hours": 3,
      "weekend": false
     }
    }
   ],
   "results": {
    "nudge": "who gets a reminder"
   },
   "lines": [],
   "readings": [
    {
     "id": "A",
     "name": "After one day, any day",
     "rules": [
      {
       "if": [
        [
         "hours_waiting",
         ">=",
         24
        ]
       ],
       "then": {
        "nudge": "reviewer"
       },
       "say": "Reviewer gets a reminder.",
       "means": "Remind the reviewer once a review has waited 24 hours, weekends included."
      },
      {
       "if": [],
       "then": {
        "nudge": "nobody"
       },
       "say": "No reminder yet.",
       "means": "Under 24 hours nobody is reminded."
      }
     ]
    },
    {
     "id": "B",
     "name": "After one working day",
     "rules": [
      {
       "if": [
        [
         "weekend",
         "=",
         false
        ],
        [
         "work_hours",
         ">=",
         8
        ]
       ],
       "then": {
        "nudge": "reviewer"
       },
       "say": "Reviewer gets a reminder.",
       "means": "Remind the reviewer after 8 working hours, and never on a weekend."
      },
      {
       "if": [],
       "then": {
        "nudge": "nobody"
       },
       "say": "No reminder yet.",
       "means": "Weekends and waits under 8 working hours bring no reminder."
      }
     ]
    },
    {
     "id": "C",
     "name": "Only after two silent days",
     "rules": [
      {
       "if": [
        [
         "quiet_hours",
         ">=",
         48
        ]
       ],
       "then": {
        "nudge": "reviewer"
       },
       "say": "Reviewer gets a reminder.",
       "means": "Remind the reviewer only after 48 hours without any action from them."
      },
      {
       "if": [],
       "then": {
        "nudge": "nobody"
       },
       "say": "No reminder yet.",
       "means": "Any action by the reviewer restarts the 48 hours."
      }
     ]
    },
    {
     "id": "D",
     "name": "Remind, then tell the lead",
     "rules": [
      {
       "if": [
        [
         "hours_waiting",
         ">=",
         72
        ]
       ],
       "then": {
        "nudge": "reviewer and lead"
       },
       "say": "Reviewer and lead get a reminder.",
       "means": "After 72 hours of waiting, the team lead is told as well as the reviewer."
      },
      {
       "if": [
        [
         "hours_waiting",
         ">=",
         24
        ]
       ],
       "then": {
        "nudge": "reviewer"
       },
       "say": "Reviewer gets a reminder.",
       "means": "After 24 hours of waiting, the reviewer is reminded."
      },
      {
       "if": [],
       "then": {
        "nudge": "nobody"
       },
       "say": "No reminder yet.",
       "means": "Under 24 hours nobody is reminded."
      }
     ]
    }
   ]
  }
 },
 "stale": {
  "text": "Close old bugs that nobody has touched.",
  "table": {
   "can_play": true,
   "actor": "Cleanup job",
   "action": "Check old bug",
   "facts": {
    "months_open": "months since the bug was reported",
    "months_quiet": "months since anyone changed it or commented",
    "serious": "true if the bug is marked serious",
    "assigned": "true if someone is named to fix it",
    "warned": "true if a closing warning went out 14 days ago with no reply"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Maya's serious crash bug is 24 months old, quiet for 14, with nobody assigned.",
     "facts": {
      "months_open": 24,
      "months_quiet": 14,
      "serious": true,
      "assigned": false,
      "warned": false
     }
    },
    {
     "id": "s2",
     "text": "Tom's typo bug is 8 months old and quiet for 7. Nobody is assigned.",
     "facts": {
      "months_open": 8,
      "months_quiet": 7,
      "serious": false,
      "assigned": false,
      "warned": false
     }
    },
    {
     "id": "s3",
     "text": "Jay's minor bug is 30 months old; the last comment was 4 months ago.",
     "facts": {
      "months_open": 30,
      "months_quiet": 4,
      "serious": false,
      "assigned": false,
      "warned": false
     }
    },
    {
     "id": "s4",
     "text": "Priya is assigned a minor bug, quiet 15 months. A warning 14 days ago got no reply.",
     "facts": {
      "months_open": 18,
      "months_quiet": 15,
      "serious": false,
      "assigned": true,
      "warned": true
     }
    },
    {
     "id": "s5",
     "text": "Sam's minor bug, quiet 13 months, unassigned, was warned 14 days ago without reply.",
     "facts": {
      "months_open": 20,
      "months_quiet": 13,
      "serious": false,
      "assigned": false,
      "warned": true
     }
    },
    {
     "id": "s6",
     "text": "Alex reported a bug 2 months ago; someone commented 1 month ago.",
     "facts": {
      "months_open": 2,
      "months_quiet": 1,
      "serious": false,
      "assigned": false,
      "warned": false
     }
    }
   ],
   "results": {
    "bug": "what happens to the bug"
   },
   "lines": [],
   "readings": [
    {
     "id": "A",
     "name": "Close after six quiet months",
     "rules": [
      {
       "if": [
        [
         "months_quiet",
         ">=",
         6
        ]
       ],
       "then": {
        "bug": "closed"
       },
       "say": "Bug closed.",
       "means": "Close any bug that has had no activity for 6 months."
      },
      {
       "if": [],
       "then": {
        "bug": "open"
       },
       "say": "Bug stays open.",
       "means": "Bugs with activity in the last 6 months stay open."
      }
     ]
    },
    {
     "id": "B",
     "name": "Warn first, then close",
     "rules": [
      {
       "if": [
        [
         "months_quiet",
         ">=",
         6
        ],
        [
         "warned",
         "=",
         true
        ]
       ],
       "then": {
        "bug": "closed"
       },
       "say": "Bug closed.",
       "means": "Close a bug quiet for 6 months only after a 14 day warning gets no reply."
      },
      {
       "if": [
        [
         "months_quiet",
         ">=",
         6
        ]
       ],
       "then": {
        "bug": "warned"
       },
       "say": "Warning: closing in 14 days.",
       "means": "A bug quiet for 6 months first gets a warning."
      },
      {
       "if": [],
       "then": {
        "bug": "open"
       },
       "say": "Bug stays open.",
       "means": "Bugs with activity in the last 6 months stay open."
      }
     ]
    },
    {
     "id": "C",
     "name": "Spare serious and assigned bugs",
     "rules": [
      {
       "if": [
        [
         "serious",
         "=",
         true
        ]
       ],
       "then": {
        "bug": "open"
       },
       "say": "Bug stays open.",
       "means": "Serious bugs are never closed automatically."
      },
      {
       "if": [
        [
         "assigned",
         "=",
         true
        ]
       ],
       "then": {
        "bug": "open"
       },
       "say": "Bug stays open.",
       "means": "Bugs with someone named to fix them are never closed automatically."
      },
      {
       "if": [
        [
         "months_quiet",
         ">=",
         12
        ]
       ],
       "then": {
        "bug": "closed"
       },
       "say": "Bug closed.",
       "means": "Close other bugs after 12 quiet months."
      },
      {
       "if": [],
       "then": {
        "bug": "open"
       },
       "say": "Bug stays open.",
       "means": "Bugs quiet for under 12 months stay open."
      }
     ]
    },
    {
     "id": "D",
     "name": "Year old and lately quiet",
     "rules": [
      {
       "if": [
        [
         "months_open",
         ">=",
         12
        ],
        [
         "months_quiet",
         ">=",
         3
        ]
       ],
       "then": {
        "bug": "closed"
       },
       "say": "Bug closed.",
       "means": "Close bugs reported at least 12 months ago that have been quiet for 3 months."
      },
      {
       "if": [],
       "then": {
        "bug": "open"
       },
       "say": "Bug stays open.",
       "means": "Newer or recently active bugs stay open."
      }
     ]
    }
   ]
  }
 },
 "delivery": {
  "text": "Show “Free delivery” in the basket when the order is £40 or more. Below £40, show “Delivery £4”.",
  "table": {
   "can_play": true,
   "actor": "shopper",
   "action": "View basket",
   "facts": {
    "full_price": "price of the items in pounds before anything is taken off",
    "after_code": "price in pounds after any discount code",
    "left_to_pay": "pounds left to pay for items after discount code and gift card"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Maya has £45 of books in the basket and enters a £10 off code.",
     "facts": {
      "full_price": 45,
      "after_code": 35,
      "left_to_pay": 35
     }
    },
    {
     "id": "s2",
     "text": "Tom has £50 of shoes in the basket and uses a £20 gift card.",
     "facts": {
      "full_price": 50,
      "after_code": 50,
      "left_to_pay": 30
     }
    },
    {
     "id": "s3",
     "text": "Jay has £60 of garden tools and enters a £5 off code.",
     "facts": {
      "full_price": 60,
      "after_code": 55,
      "left_to_pay": 55
     }
    },
    {
     "id": "s4",
     "text": "Priya's basket holds a lamp costing exactly £40, with no code or gift card.",
     "facts": {
      "full_price": 40,
      "after_code": 40,
      "left_to_pay": 40
     }
    },
    {
     "id": "s5",
     "text": "Sam has £25 of socks in the basket, with no code or gift card.",
     "facts": {
      "full_price": 25,
      "after_code": 25,
      "left_to_pay": 25
     }
    },
    {
     "id": "s6",
     "text": "Alex has £48 of paint, a £5 off code and a £10 gift card.",
     "facts": {
      "full_price": 48,
      "after_code": 43,
      "left_to_pay": 33
     }
    },
    {
     "id": "s7",
     "text": "Maya has £43 of toys, a £4 off code and a £6 gift card.",
     "facts": {
      "full_price": 43,
      "after_code": 39,
      "left_to_pay": 33
     }
    }
   ],
   "results": {
    "delivery_fee": "pounds charged for delivery"
   },
   "lines": [
    {
     "quote": "Show “Free delivery” in the basket when the order is £40 or more.",
     "check": {
      "if": [
       [
        "left_to_pay",
        ">=",
        40
       ]
      ],
      "then": [
       "delivery_fee",
       "=",
       0
      ]
     }
    },
    {
     "quote": "Below £40, show “Delivery £4”.",
     "check": {
      "if": [
       [
        "full_price",
        "<",
        40
       ]
      ],
      "then": [
       "delivery_fee",
       "=",
       4
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "Price before any money off",
     "rules": [
      {
       "if": [
        [
         "full_price",
         ">=",
         40
        ]
       ],
       "then": {
        "delivery_fee": 0
       },
       "say": "Free delivery",
       "means": "The £40 is counted on item prices before codes or gift cards."
      },
      {
       "if": [],
       "then": {
        "delivery_fee": 4
       },
       "say": "Delivery £4",
       "means": "Items priced under £40 in total pay £4 delivery."
      }
     ]
    },
    {
     "id": "B",
     "name": "Price after discount code",
     "rules": [
      {
       "if": [
        [
         "after_code",
         ">=",
         40
        ]
       ],
       "then": {
        "delivery_fee": 0
       },
       "say": "Free delivery",
       "means": "The £40 is counted after discount codes, but gift cards do not reduce it."
      },
      {
       "if": [],
       "then": {
        "delivery_fee": 4
       },
       "say": "Delivery £4",
       "means": "An order under £40 after discount codes pays £4 delivery."
      }
     ]
    },
    {
     "id": "C",
     "name": "Money still left to pay",
     "rules": [
      {
       "if": [
        [
         "left_to_pay",
         ">=",
         40
        ]
       ],
       "then": {
        "delivery_fee": 0
       },
       "say": "Free delivery",
       "means": "The £40 is counted on what is left to pay after codes and gift cards."
      },
      {
       "if": [],
       "then": {
        "delivery_fee": 4
       },
       "say": "Delivery £4",
       "means": "If less than £40 is left to pay for items, delivery costs £4."
      }
     ]
    }
   ]
  }
 },
 "discount": {
  "text": "Give returning customers 10% off this month.",
  "table": {
   "can_play": true,
   "actor": "customer",
   "action": "Place order",
   "facts": {
    "has_ordered": "they have ordered at least once before",
    "ordered_before_month": "they ordered before this month began",
    "months_since": "months since their previous order, 99 if none",
    "already_used": "they already had the 10% off this month",
    "this_month": "this order is placed during the offer month"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Maya first ordered on the 3rd of this month and orders again on the 20th.",
     "facts": {
      "has_ordered": true,
      "ordered_before_month": false,
      "months_since": 1,
      "already_used": false,
      "this_month": true
     }
    },
    {
     "id": "s2",
     "text": "Tom, a customer since March, had 10% off last week and orders again.",
     "facts": {
      "has_ordered": true,
      "ordered_before_month": true,
      "months_since": 1,
      "already_used": true,
      "this_month": true
     }
    },
    {
     "id": "s3",
     "text": "Priya last ordered 26 months ago and orders a kettle this month.",
     "facts": {
      "has_ordered": true,
      "ordered_before_month": true,
      "months_since": 26,
      "already_used": false,
      "this_month": true
     }
    },
    {
     "id": "s4",
     "text": "Jay last ordered 2 months ago and orders coffee this month.",
     "facts": {
      "has_ordered": true,
      "ordered_before_month": true,
      "months_since": 2,
      "already_used": false,
      "this_month": true
     }
    },
    {
     "id": "s5",
     "text": "Sam places a first ever order, for a £30 rug, this month.",
     "facts": {
      "has_ordered": false,
      "ordered_before_month": false,
      "months_since": 99,
      "already_used": false,
      "this_month": true
     }
    },
    {
     "id": "s6",
     "text": "Alex last ordered 2 months ago and next orders after this month has ended.",
     "facts": {
      "has_ordered": true,
      "ordered_before_month": true,
      "months_since": 2,
      "already_used": false,
      "this_month": false
     }
    },
    {
     "id": "s7",
     "text": "Priya first ordered this month, already had 10% off 1 time, and now orders again.",
     "facts": {
      "has_ordered": true,
      "ordered_before_month": false,
      "months_since": 1,
      "already_used": true,
      "this_month": true
     }
    },
    {
     "id": "s8",
     "text": "Maya last ordered 13 months ago and orders a lamp this month.",
     "facts": {
      "has_ordered": true,
      "ordered_before_month": true,
      "months_since": 13,
      "already_used": false,
      "this_month": true
     }
    }
   ],
   "results": {
    "percent_off": "percentage taken off this order"
   },
   "lines": [
    {
     "quote": "returning customers",
     "check": {
      "if": [
       [
        "has_ordered",
        "=",
        false
       ]
      ],
      "then": [
       "percent_off",
       "=",
       0
      ]
     }
    },
    {
     "quote": "this month",
     "check": {
      "if": [
       [
        "this_month",
        "=",
        false
       ]
      ],
      "then": [
       "percent_off",
       "=",
       0
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "Anyone who has ordered before",
     "rules": [
      {
       "if": [
        [
         "this_month",
         "=",
         false
        ]
       ],
       "then": {
        "percent_off": 0
       },
       "say": "Full price.",
       "means": "The offer stops when this month ends."
      },
      {
       "if": [
        [
         "has_ordered",
         "=",
         true
        ]
       ],
       "then": {
        "percent_off": 10
       },
       "say": "10% off applied.",
       "means": "Anyone with an earlier order gets 10% off every order this month."
      },
      {
       "if": [],
       "then": {
        "percent_off": 0
       },
       "say": "Full price.",
       "means": "A first order is full price."
      }
     ]
    },
    {
     "id": "B",
     "name": "Only customers from before this month",
     "rules": [
      {
       "if": [
        [
         "this_month",
         "=",
         false
        ]
       ],
       "then": {
        "percent_off": 0
       },
       "say": "Full price.",
       "means": "The offer stops when this month ends."
      },
      {
       "if": [
        [
         "ordered_before_month",
         "=",
         true
        ]
       ],
       "then": {
        "percent_off": 10
       },
       "say": "10% off applied.",
       "means": "Only people who ordered before this month began get 10% off."
      },
      {
       "if": [],
       "then": {
        "percent_off": 0
       },
       "say": "Full price.",
       "means": "People who first ordered this month pay full price."
      }
     ]
    },
    {
     "id": "C",
     "name": "One discounted order each",
     "rules": [
      {
       "if": [
        [
         "this_month",
         "=",
         false
        ]
       ],
       "then": {
        "percent_off": 0
       },
       "say": "Full price.",
       "means": "The offer stops when this month ends."
      },
      {
       "if": [
        [
         "already_used",
         "=",
         true
        ]
       ],
       "then": {
        "percent_off": 0
       },
       "say": "Full price. Discount already used.",
       "means": "Each returning customer gets the 10% off only once."
      },
      {
       "if": [
        [
         "has_ordered",
         "=",
         true
        ]
       ],
       "then": {
        "percent_off": 10
       },
       "say": "10% off applied.",
       "means": "A returning customer gets 10% off one order this month."
      },
      {
       "if": [],
       "then": {
        "percent_off": 0
       },
       "say": "Full price.",
       "means": "A first order is full price."
      }
     ]
    },
    {
     "id": "D",
     "name": "Ordered within the last year",
     "rules": [
      {
       "if": [
        [
         "this_month",
         "=",
         false
        ]
       ],
       "then": {
        "percent_off": 0
       },
       "say": "Full price.",
       "means": "The offer stops when this month ends."
      },
      {
       "if": [
        [
         "has_ordered",
         "=",
         true
        ],
        [
         "months_since",
         "<=",
         12
        ]
       ],
       "then": {
        "percent_off": 10
       },
       "say": "10% off applied.",
       "means": "A returning customer is someone who ordered in the last 12 months."
      },
      {
       "if": [],
       "then": {
        "percent_off": 0
       },
       "say": "Full price.",
       "means": "New customers and those away over a year pay full price."
      }
     ]
    }
   ]
  }
 },
 "expenses": {
  "text": "Managers should approve expenses over £500.",
  "table": {
   "can_play": true,
   "actor": "employee",
   "action": "Submit claim",
   "facts": {
    "claim_total": "total of the claim in pounds",
    "biggest_item": "cost in pounds of the most expensive single item",
    "is_manager": "the person claiming is a manager",
    "manager_away": "their own manager is away"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Maya claims a £300 train fare and a £300 hotel together, £600 in all.",
     "facts": {
      "claim_total": 600,
      "biggest_item": 300,
      "is_manager": false,
      "manager_away": false
     }
    },
    {
     "id": "s2",
     "text": "Tom, who is a manager, claims £900 for a laptop.",
     "facts": {
      "claim_total": 900,
      "biggest_item": 900,
      "is_manager": true,
      "manager_away": false
     }
    },
    {
     "id": "s3",
     "text": "Jay claims a £750 flight while his manager is away on holiday.",
     "facts": {
      "claim_total": 750,
      "biggest_item": 750,
      "is_manager": false,
      "manager_away": true
     }
    },
    {
     "id": "s4",
     "text": "Priya claims an £800 conference ticket, and her manager is in the office.",
     "facts": {
      "claim_total": 800,
      "biggest_item": 800,
      "is_manager": false,
      "manager_away": false
     }
    },
    {
     "id": "s5",
     "text": "Sam claims £60 for a dinner with a client.",
     "facts": {
      "claim_total": 60,
      "biggest_item": 60,
      "is_manager": false,
      "manager_away": false
     }
    },
    {
     "id": "s6",
     "text": "Alex claims exactly £500 for an office chair.",
     "facts": {
      "claim_total": 500,
      "biggest_item": 500,
      "is_manager": false,
      "manager_away": false
     }
    },
    {
     "id": "s7",
     "text": "Sam, a manager, claims a £450 flight and £350 hotel while their manager is away.",
     "facts": {
      "claim_total": 800,
      "biggest_item": 450,
      "is_manager": true,
      "manager_away": true
     }
    },
    {
     "id": "s8",
     "text": "Jay claims a £510 phone and a £20 case while their manager is away.",
     "facts": {
      "claim_total": 530,
      "biggest_item": 510,
      "is_manager": false,
      "manager_away": true
     }
    }
   ],
   "results": {
    "approver": "who must approve before it is paid: manager, stand-in or none"
   },
   "lines": [
    {
     "quote": "Managers should approve expenses over £500.",
     "check": {
      "if": [
       [
        "biggest_item",
        ">",
        500
       ],
       [
        "is_manager",
        "=",
        false
       ],
       [
        "manager_away",
        "=",
        false
       ]
      ],
      "then": [
       "approver",
       "=",
       "manager"
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "Claim total, wait for manager",
     "rules": [
      {
       "if": [
        [
         "claim_total",
         ">",
         500
        ]
       ],
       "then": {
        "approver": "manager"
       },
       "say": "Waiting for your manager to approve.",
       "means": "A claim totalling over £500 waits for the person's own manager, even if away or a manager themselves."
      },
      {
       "if": [],
       "then": {
        "approver": "none"
       },
       "say": "Accepted. No approval needed.",
       "means": "Claims of £500 or less need no approval."
      }
     ]
    },
    {
     "id": "B",
     "name": "Only single items over £500",
     "rules": [
      {
       "if": [
        [
         "biggest_item",
         ">",
         500
        ]
       ],
       "then": {
        "approver": "manager"
       },
       "say": "Waiting for your manager to approve.",
       "means": "Approval is needed only when a single item costs over £500."
      },
      {
       "if": [],
       "then": {
        "approver": "none"
       },
       "say": "Accepted. No approval needed.",
       "means": "Several smaller items need no approval, whatever they add up to."
      }
     ]
    },
    {
     "id": "C",
     "name": "Stand-in when manager is away",
     "rules": [
      {
       "if": [
        [
         "claim_total",
         ">",
         500
        ],
        [
         "manager_away",
         "=",
         true
        ]
       ],
       "then": {
        "approver": "stand-in"
       },
       "say": "Sent to another manager to approve.",
       "means": "If the person's manager is away, another manager approves claims over £500."
      },
      {
       "if": [
        [
         "claim_total",
         ">",
         500
        ]
       ],
       "then": {
        "approver": "manager"
       },
       "say": "Waiting for your manager to approve.",
       "means": "A claim totalling over £500 goes to the person's own manager."
      },
      {
       "if": [],
       "then": {
        "approver": "none"
       },
       "say": "Accepted. No approval needed.",
       "means": "Claims of £500 or less need no approval."
      }
     ]
    },
    {
     "id": "D",
     "name": "Managers' own claims pass",
     "rules": [
      {
       "if": [
        [
         "claim_total",
         ">",
         500
        ],
        [
         "is_manager",
         "=",
         true
        ]
       ],
       "then": {
        "approver": "none"
       },
       "say": "Accepted. No approval needed.",
       "means": "A manager's own claim counts as already approved."
      },
      {
       "if": [
        [
         "claim_total",
         ">",
         500
        ]
       ],
       "then": {
        "approver": "manager"
       },
       "say": "Waiting for your manager to approve.",
       "means": "Other people's claims totalling over £500 need their manager's approval."
      },
      {
       "if": [],
       "then": {
        "approver": "none"
       },
       "say": "Accepted. No approval needed.",
       "means": "Claims of £500 or less need no approval."
      }
     ]
    }
   ]
  }
 },
 "holiday": {
  "text": "Let people carry over holiday they haven’t used.",
  "table": {
   "can_play": true,
   "actor": "employee",
   "action": "End the year",
   "facts": {
    "days_unused": "holiday days not used by the end of the year",
    "asked": "they asked before year end to carry days over"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Maya ends the year with 12 unused days and never asked to keep them.",
     "facts": {
      "days_unused": 12,
      "asked": false
     }
    },
    {
     "id": "s2",
     "text": "Tom has 4 unused days and asked in December to keep them.",
     "facts": {
      "days_unused": 4,
      "asked": true
     }
    },
    {
     "id": "s3",
     "text": "Priya has 9 unused days and asked in November to keep them.",
     "facts": {
      "days_unused": 9,
      "asked": true
     }
    },
    {
     "id": "s4",
     "text": "Jay has 3 unused days at year end and did not ask to keep them.",
     "facts": {
      "days_unused": 3,
      "asked": false
     }
    },
    {
     "id": "s5",
     "text": "Sam has 20 unused days after a busy year and asked to keep them.",
     "facts": {
      "days_unused": 20,
      "asked": true
     }
    }
   ],
   "results": {
    "carried": "unused holiday moved into the new year: all, 5 days or nothing",
    "left_in_july": "carried holiday still usable in July if not yet taken"
   },
   "lines": [
    {
     "quote": "Let people carry over holiday they haven’t used.",
     "check": {
      "if": [
       [
        "asked",
        "=",
        true
       ],
       [
        "days_unused",
        "<=",
        5
       ]
      ],
      "then": [
       "carried",
       "=",
       "all"
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "Everything carries, no end date",
     "rules": [
      {
       "if": [],
       "then": {
        "carried": "all",
        "left_in_july": "all"
       },
       "say": "All {days_unused} days moved to next year.",
       "means": "All unused holiday carries over automatically and never expires."
      }
     ]
    },
    {
     "id": "B",
     "name": "At most 5 days",
     "rules": [
      {
       "if": [
        [
         "days_unused",
         ">",
         5
        ]
       ],
       "then": {
        "carried": "5 days",
        "left_in_july": "5 days"
       },
       "say": "5 days moved over. The rest are lost.",
       "means": "No more than 5 unused days carry over."
      },
      {
       "if": [],
       "then": {
        "carried": "all",
        "left_in_july": "all"
       },
       "say": "All {days_unused} days moved to next year.",
       "means": "Up to 5 unused days carry over in full."
      }
     ]
    },
    {
     "id": "C",
     "name": "Use them by end of March",
     "rules": [
      {
       "if": [],
       "then": {
        "carried": "all",
        "left_in_july": "nothing"
       },
       "say": "{days_unused} days moved. Use by 31 March.",
       "means": "All unused days carry over but are lost if not taken by 31 March."
      }
     ]
    },
    {
     "id": "D",
     "name": "Only if they ask",
     "rules": [
      {
       "if": [
        [
         "asked",
         "=",
         true
        ]
       ],
       "then": {
        "carried": "all",
        "left_in_july": "all"
       },
       "say": "All {days_unused} days moved to next year.",
       "means": "Unused days carry over when the person asks before the year ends."
      },
      {
       "if": [],
       "then": {
        "carried": "nothing",
        "left_in_july": "nothing"
       },
       "say": "Unused days are gone.",
       "means": "Without a request before year end, unused days are lost."
      }
     ]
    }
   ]
  }
 },
 "late": {
  "text": "Give customers their money back when a delivery is late.",
  "table": {
   "can_play": true,
   "actor": "Customer",
   "action": "Get delivery",
   "facts": {
    "minutes_late": "minutes after the promised time (below zero means early)",
    "asked": "the customer asked for money back"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Maya's $40 dinner arrives 90 minutes late. She never asks for money back.",
     "facts": {
      "minutes_late": 90,
      "asked": false
     }
    },
    {
     "id": "s2",
     "text": "Tom's $25 pizza arrives 10 minutes late, and he asks for money back.",
     "facts": {
      "minutes_late": 10,
      "asked": true
     }
    },
    {
     "id": "s3",
     "text": "Jay's $80 groceries arrive 180 minutes late, and he asks for money back.",
     "facts": {
      "minutes_late": 180,
      "asked": true
     }
    },
    {
     "id": "s4",
     "text": "Priya's $30 parcel arrives 25 minutes late. She says nothing.",
     "facts": {
      "minutes_late": 25,
      "asked": false
     }
    },
    {
     "id": "s5",
     "text": "Sam's $50 flowers arrive 15 minutes early, but Sam still asks for money back.",
     "facts": {
      "minutes_late": -15,
      "asked": true
     }
    }
   ],
   "results": {
    "money_back": "what is paid back: everything, delivery fee or nothing"
   },
   "lines": [
    {
     "quote": "Give customers their money back when a delivery is late.",
     "check": {
      "if": [
       [
        "minutes_late",
        ">=",
        120
       ],
       [
        "asked",
        "=",
        true
       ]
      ],
      "then": [
       "money_back",
       "!=",
       "nothing"
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "Everything back, automatically",
     "rules": [
      {
       "if": [
        [
         "minutes_late",
         ">",
         0
        ]
       ],
       "then": {
        "money_back": "everything"
       },
       "say": "Sorry we're late. Full refund sent.",
       "means": "Any late delivery is refunded in full without the customer asking."
      },
      {
       "if": [],
       "then": {
        "money_back": "nothing"
       },
       "say": "No money comes back.",
       "means": "Deliveries that are not late get no refund."
      }
     ]
    },
    {
     "id": "B",
     "name": "Only the delivery fee",
     "rules": [
      {
       "if": [
        [
         "minutes_late",
         ">",
         0
        ]
       ],
       "then": {
        "money_back": "delivery fee"
       },
       "say": "Sorry we're late. Delivery fee refunded.",
       "means": "Any late delivery gets the delivery fee back automatically, but not the price of the goods."
      },
      {
       "if": [],
       "then": {
        "money_back": "nothing"
       },
       "say": "No money comes back.",
       "means": "Deliveries that are not late get no refund."
      }
     ]
    },
    {
     "id": "C",
     "name": "Full refund when asked",
     "rules": [
      {
       "if": [
        [
         "minutes_late",
         ">",
         0
        ],
        [
         "asked",
         "=",
         true
        ]
       ],
       "then": {
        "money_back": "everything"
       },
       "say": "Request approved. Full refund sent.",
       "means": "A customer whose delivery is late gets a full refund once they ask for it."
      },
      {
       "if": [],
       "then": {
        "money_back": "nothing"
       },
       "say": "No money comes back.",
       "means": "Nothing is refunded unless the delivery is late and the customer asks."
      }
     ]
    },
    {
     "id": "D",
     "name": "Full refund after one hour",
     "rules": [
      {
       "if": [
        [
         "minutes_late",
         ">=",
         60
        ]
       ],
       "then": {
        "money_back": "everything"
       },
       "say": "Over an hour late. Full refund sent.",
       "means": "A delivery counts as late after 60 minutes, and is then refunded in full automatically."
      },
      {
       "if": [],
       "then": {
        "money_back": "nothing"
       },
       "say": "No money comes back.",
       "means": "Delays under an hour get no refund."
      }
     ]
    }
   ]
  }
 },
 "invoice": {
  "text": "Remind customers who haven’t paid their invoice.",
  "table": {
   "can_play": true,
   "actor": "Billing system",
   "action": "Check invoice",
   "facts": {
    "paid": "the invoice has been paid",
    "days_past_due": "days since payment was due (below zero means not due yet)",
    "reminders_sent": "reminders already sent for this invoice",
    "days_quiet": "days since we last wrote to the customer about this invoice"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Maya's $200 invoice is due in 3 days. We last wrote 27 days ago.",
     "facts": {
      "paid": false,
      "days_past_due": -3,
      "reminders_sent": 0,
      "days_quiet": 27
     }
    },
    {
     "id": "s2",
     "text": "Tom's $90 invoice is 2 days overdue. No reminder yet; billed 32 days ago.",
     "facts": {
      "paid": false,
      "days_past_due": 2,
      "reminders_sent": 0,
      "days_quiet": 32
     }
    },
    {
     "id": "s3",
     "text": "Jay's $450 invoice is 20 days overdue. One reminder went out 8 days ago.",
     "facts": {
      "paid": false,
      "days_past_due": 20,
      "reminders_sent": 1,
      "days_quiet": 8
     }
    },
    {
     "id": "s4",
     "text": "Priya is 60 days overdue on $300. Three reminders sent, the last 10 days ago.",
     "facts": {
      "paid": false,
      "days_past_due": 60,
      "reminders_sent": 3,
      "days_quiet": 10
     }
    },
    {
     "id": "s5",
     "text": "Sam paid a $120 invoice. It was due 5 days ago; we wrote 35 days ago.",
     "facts": {
      "paid": true,
      "days_past_due": 5,
      "reminders_sent": 1,
      "days_quiet": 35
     }
    },
    {
     "id": "s6",
     "text": "Alex is 9 days overdue on $75 and was reminded 2 days ago.",
     "facts": {
      "paid": false,
      "days_past_due": 9,
      "reminders_sent": 1,
      "days_quiet": 2
     }
    },
    {
     "id": "s7",
     "text": "Maya is 10 days overdue on $150. One reminder went out 8 days ago.",
     "facts": {
      "paid": false,
      "days_past_due": 10,
      "reminders_sent": 1,
      "days_quiet": 8
     }
    },
    {
     "id": "s8",
     "text": "Sam's $60 invoice is due in 1 day. No reminder yet; billed 29 days ago.",
     "facts": {
      "paid": false,
      "days_past_due": -1,
      "reminders_sent": 0,
      "days_quiet": 29
     }
    }
   ],
   "results": {
    "reminder": "a reminder goes to the customer today"
   },
   "lines": [
    {
     "quote": "who haven’t paid their invoice",
     "check": {
      "if": [
       [
        "paid",
        "=",
        true
       ]
      ],
      "then": [
       "reminder",
       "=",
       false
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "One reminder after due date",
     "rules": [
      {
       "if": [
        [
         "paid",
         "=",
         false
        ],
        [
         "days_past_due",
         ">",
         0
        ],
        [
         "reminders_sent",
         "<",
         1
        ]
       ],
       "then": {
        "reminder": true
       },
       "say": "Your invoice is overdue. Please pay.",
       "means": "Send one reminder once the due date has passed, and no more."
      },
      {
       "if": [],
       "then": {
        "reminder": false
       },
       "say": "No reminder is sent.",
       "means": "Nobody else is reminded."
      }
     ]
    },
    {
     "id": "B",
     "name": "Weekly until paid",
     "rules": [
      {
       "if": [
        [
         "paid",
         "=",
         false
        ],
        [
         "days_past_due",
         ">",
         0
        ],
        [
         "reminders_sent",
         "<",
         1
        ]
       ],
       "then": {
        "reminder": true
       },
       "say": "Your invoice is overdue. Please pay.",
       "means": "Send the first reminder once the due date has passed."
      },
      {
       "if": [
        [
         "paid",
         "=",
         false
        ],
        [
         "days_past_due",
         ">",
         0
        ],
        [
         "days_quiet",
         ">=",
         7
        ]
       ],
       "then": {
        "reminder": true
       },
       "say": "Still unpaid. Please pay your invoice.",
       "means": "Repeat the reminder every week until the invoice is paid."
      },
      {
       "if": [],
       "then": {
        "reminder": false
       },
       "say": "No reminder is sent.",
       "means": "Nobody else is reminded."
      }
     ]
    },
    {
     "id": "C",
     "name": "Heads-up before, then weekly",
     "rules": [
      {
       "if": [
        [
         "paid",
         "=",
         false
        ],
        [
         "days_past_due",
         ">=",
         -3
        ],
        [
         "reminders_sent",
         "<",
         1
        ]
       ],
       "then": {
        "reminder": true
       },
       "say": "Please remember to pay your invoice.",
       "means": "Send the first reminder three days before the due date."
      },
      {
       "if": [
        [
         "paid",
         "=",
         false
        ],
        [
         "days_past_due",
         ">",
         0
        ],
        [
         "days_quiet",
         ">=",
         7
        ]
       ],
       "then": {
        "reminder": true
       },
       "say": "Still unpaid. Please pay your invoice.",
       "means": "After the due date, remind weekly until paid."
      },
      {
       "if": [],
       "then": {
        "reminder": false
       },
       "say": "No reminder is sent.",
       "means": "Nobody else is reminded."
      }
     ]
    },
    {
     "id": "D",
     "name": "Wait two weeks, three at most",
     "rules": [
      {
       "if": [
        [
         "paid",
         "=",
         false
        ],
        [
         "days_past_due",
         ">=",
         14
        ],
        [
         "reminders_sent",
         "<",
         1
        ]
       ],
       "then": {
        "reminder": true
       },
       "say": "Your invoice is well overdue. Please pay.",
       "means": "Send the first reminder only when payment is two weeks late."
      },
      {
       "if": [
        [
         "paid",
         "=",
         false
        ],
        [
         "days_past_due",
         ">=",
         14
        ],
        [
         "days_quiet",
         ">=",
         7
        ],
        [
         "reminders_sent",
         "<",
         3
        ]
       ],
       "then": {
        "reminder": true
       },
       "say": "Still unpaid. Please pay your invoice.",
       "means": "Repeat weekly, but never send more than three reminders."
      },
      {
       "if": [],
       "then": {
        "reminder": false
       },
       "say": "No reminder is sent.",
       "means": "Nobody else is reminded."
      }
     ]
    }
   ]
  }
 },
 "fridge": {
  "text": "Warn us when the vaccine fridge gets too warm.",
  "table": {
   "can_play": true,
   "actor": "Fridge sensor",
   "action": "Read temperature",
   "facts": {
    "temperature": "degrees Celsius inside the fridge",
    "minutes_warm": "minutes the fridge has stayed at about this temperature"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Maya leaves the vaccine fridge door open; it reads 9°C for 2 minutes.",
     "facts": {
      "temperature": 9,
      "minutes_warm": 2
     }
    },
    {
     "id": "s2",
     "text": "Tom's clinic fridge has sat at 7.5°C for 10 minutes.",
     "facts": {
      "temperature": 7.5,
      "minutes_warm": 10
     }
    },
    {
     "id": "s3",
     "text": "Jay's pharmacy fridge has been at 10°C for 45 minutes.",
     "facts": {
      "temperature": 10,
      "minutes_warm": 45
     }
    },
    {
     "id": "s4",
     "text": "Priya's vaccine fridge has held a steady 5°C for 120 minutes.",
     "facts": {
      "temperature": 5,
      "minutes_warm": 120
     }
    },
    {
     "id": "s5",
     "text": "Overnight, Sam's vaccine fridge stays at 13°C for 90 minutes.",
     "facts": {
      "temperature": 13,
      "minutes_warm": 90
     }
    }
   ],
   "results": {
    "warned": "who is warned: nobody, team or team and manager"
   },
   "lines": [
    {
     "quote": "Warn us when the vaccine fridge gets too warm.",
     "check": {
      "if": [
       [
        "temperature",
        ">=",
        12
       ],
       [
        "minutes_warm",
        ">=",
        60
       ]
      ],
      "then": [
       "warned",
       "!=",
       "nobody"
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "Warn the moment above 8°C",
     "rules": [
      {
       "if": [
        [
         "temperature",
         ">",
         8
        ]
       ],
       "then": {
        "warned": "team"
       },
       "say": "Fridge too warm: {temperature}°C.",
       "means": "Warn the team as soon as the fridge goes above 8°C."
      },
      {
       "if": [],
       "then": {
        "warned": "nobody"
       },
       "say": "Nothing happens.",
       "means": "At 8°C or below nobody is warned."
      }
     ]
    },
    {
     "id": "B",
     "name": "Warn after 30 warm minutes",
     "rules": [
      {
       "if": [
        [
         "temperature",
         ">",
         8
        ],
        [
         "minutes_warm",
         ">=",
         30
        ]
       ],
       "then": {
        "warned": "team"
       },
       "say": "Fridge warm for over 30 minutes.",
       "means": "Warn the team only after the fridge has been above 8°C for 30 minutes."
      },
      {
       "if": [],
       "then": {
        "warned": "nobody"
       },
       "say": "Nothing happens yet.",
       "means": "Short rises such as an open door are ignored."
      }
     ]
    },
    {
     "id": "C",
     "name": "Early warning above 7°C",
     "rules": [
      {
       "if": [
        [
         "temperature",
         ">",
         7
        ]
       ],
       "then": {
        "warned": "team"
       },
       "say": "Fridge getting warm: {temperature}°C.",
       "means": "Warn the team above 7°C, before vaccines reach the 8°C limit."
      },
      {
       "if": [],
       "then": {
        "warned": "nobody"
       },
       "say": "Nothing happens.",
       "means": "At 7°C or below nobody is warned."
      }
     ]
    },
    {
     "id": "D",
     "name": "Team first, then manager",
     "rules": [
      {
       "if": [
        [
         "temperature",
         ">",
         8
        ],
        [
         "minutes_warm",
         ">=",
         30
        ]
       ],
       "then": {
        "warned": "team and manager"
       },
       "say": "Still too warm. Manager called too.",
       "means": "If it stays above 8°C for 30 minutes, the manager is called as well."
      },
      {
       "if": [
        [
         "temperature",
         ">",
         8
        ]
       ],
       "then": {
        "warned": "team"
       },
       "say": "Fridge too warm: {temperature}°C.",
       "means": "Warn the team as soon as the fridge goes above 8°C."
      },
      {
       "if": [],
       "then": {
        "warned": "nobody"
       },
       "say": "Nothing happens.",
       "means": "At 8°C or below nobody is warned."
      }
     ]
    }
   ]
  }
 },
 "reminder": {
  "text": "Text patients a reminder before their appointment.",
  "table": {
   "can_play": true,
   "actor": "Clinic system",
   "action": "Check appointment",
   "facts": {
    "hours_until": "hours until the appointment (below zero means it has passed)",
    "texts_sent": "reminder texts already sent for this appointment"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Maya's dentist visit is 144 hours away, and no text has gone out.",
     "facts": {
      "hours_until": 144,
      "texts_sent": 0
     }
    },
    {
     "id": "s2",
     "text": "Tom's check-up is 40 hours away, and no text has gone out.",
     "facts": {
      "hours_until": 40,
      "texts_sent": 0
     }
    },
    {
     "id": "s3",
     "text": "Jay's eye test is 20 hours away. He has had one text.",
     "facts": {
      "hours_until": 20,
      "texts_sent": 1
     }
    },
    {
     "id": "s4",
     "text": "Priya's scan is 20 hours away, and no text has gone out.",
     "facts": {
      "hours_until": 20,
      "texts_sent": 0
     }
    },
    {
     "id": "s5",
     "text": "Sam booked a visit just 1 hour from now. No text yet.",
     "facts": {
      "hours_until": 1,
      "texts_sent": 0
     }
    },
    {
     "id": "s6",
     "text": "Alex's appointment was 3 hours ago, and no text ever went out.",
     "facts": {
      "hours_until": -3,
      "texts_sent": 0
     }
    },
    {
     "id": "s7",
     "text": "Maya's physio session is 50 hours away, and no text has gone out.",
     "facts": {
      "hours_until": 50,
      "texts_sent": 0
     }
    },
    {
     "id": "s8",
     "text": "Tom's blood test is 3 hours away, and no text has gone out.",
     "facts": {
      "hours_until": 3,
      "texts_sent": 0
     }
    }
   ],
   "results": {
    "text": "what is texted now: none, reminder or confirm request"
   },
   "lines": [
    {
     "quote": "before their appointment",
     "check": {
      "if": [
       [
        "hours_until",
        "<",
        0
       ]
      ],
      "then": [
       "text",
       "=",
       "none"
      ]
     }
    },
    {
     "quote": "Text patients a reminder before their appointment.",
     "check": {
      "if": [
       [
        "hours_until",
        ">",
        0
       ],
       [
        "hours_until",
        "<=",
        2
       ],
       [
        "texts_sent",
        "<",
        1
       ]
      ],
      "then": [
       "text",
       "!=",
       "none"
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "One text the day before",
     "rules": [
      {
       "if": [
        [
         "hours_until",
         ">",
         0
        ],
        [
         "hours_until",
         "<=",
         24
        ],
        [
         "texts_sent",
         "<",
         1
        ]
       ],
       "then": {
        "text": "reminder"
       },
       "say": "Reminder: your appointment is coming up.",
       "means": "Send one text within 24 hours before the appointment."
      },
      {
       "if": [],
       "then": {
        "text": "none"
       },
       "say": "No text is sent.",
       "means": "No other texts go out."
      }
     ]
    },
    {
     "id": "B",
     "name": "Week before and day before",
     "rules": [
      {
       "if": [
        [
         "hours_until",
         ">",
         0
        ],
        [
         "hours_until",
         "<=",
         24
        ],
        [
         "texts_sent",
         "<",
         2
        ]
       ],
       "then": {
        "text": "reminder"
       },
       "say": "Reminder: your appointment is very soon.",
       "means": "Send a text in the last 24 hours, even if an earlier one went out."
      },
      {
       "if": [
        [
         "hours_until",
         ">",
         24
        ],
        [
         "hours_until",
         "<=",
         168
        ],
        [
         "texts_sent",
         "<",
         1
        ]
       ],
       "then": {
        "text": "reminder"
       },
       "say": "Reminder: you have an appointment this week.",
       "means": "Also send a first text up to a week before."
      },
      {
       "if": [],
       "then": {
        "text": "none"
       },
       "say": "No text is sent.",
       "means": "No other texts go out."
      }
     ]
    },
    {
     "id": "C",
     "name": "Two hours before",
     "rules": [
      {
       "if": [
        [
         "hours_until",
         ">",
         0
        ],
        [
         "hours_until",
         "<=",
         2
        ],
        [
         "texts_sent",
         "<",
         1
        ]
       ],
       "then": {
        "text": "reminder"
       },
       "say": "Reminder: your appointment is soon.",
       "means": "Send one text within two hours before the appointment."
      },
      {
       "if": [],
       "then": {
        "text": "none"
       },
       "say": "No text is sent.",
       "means": "No other texts go out."
      }
     ]
    },
    {
     "id": "D",
     "name": "Two days before, please confirm",
     "rules": [
      {
       "if": [
        [
         "hours_until",
         ">",
         0
        ],
        [
         "hours_until",
         "<=",
         48
        ],
        [
         "texts_sent",
         "<",
         1
        ]
       ],
       "then": {
        "text": "confirm request"
       },
       "say": "Appointment soon. Reply YES to confirm.",
       "means": "Send one text within 48 hours that asks the patient to confirm."
      },
      {
       "if": [],
       "then": {
        "text": "none"
       },
       "say": "No text is sent.",
       "means": "No other texts go out."
      }
     ]
    }
   ]
  }
 },
 "tolerance": {
  "text": "Stop the line when a part is out of tolerance.",
  "table": {
   "can_play": true,
   "actor": "Line worker",
   "action": "Measure part",
   "facts": {
    "off_mm": "how far the first measurement is from the right size, in mm; up to 0.5 is allowed",
    "second_off_mm": "how far a second measurement of the same part is from the right size, in mm"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Maya's part measures 0.8 mm off, then only 0.3 mm on a second try. 0.5 is allowed.",
     "facts": {
      "off_mm": 0.8,
      "second_off_mm": 0.3
     }
    },
    {
     "id": "s2",
     "text": "Tom's part measures 0.9 mm off both times. Only 0.5 mm is allowed.",
     "facts": {
      "off_mm": 0.9,
      "second_off_mm": 0.9
     }
    },
    {
     "id": "s3",
     "text": "Jay's part measures 0.2 mm off both times. Up to 0.5 mm is allowed.",
     "facts": {
      "off_mm": 0.2,
      "second_off_mm": 0.2
     }
    },
    {
     "id": "s4",
     "text": "Priya's part is exactly 0.5 mm off both times, right on the allowed limit.",
     "facts": {
      "off_mm": 0.5,
      "second_off_mm": 0.5
     }
    },
    {
     "id": "s5",
     "text": "Sam's part measures 0.6 mm off, then 0.7 mm. Only 0.5 mm is allowed.",
     "facts": {
      "off_mm": 0.6,
      "second_off_mm": 0.7
     }
    }
   ],
   "results": {
    "line": "whether the line is running or stopped",
    "restart_by": "who has to act before the line runs again: none, worker or supervisor"
   },
   "lines": [
    {
     "quote": "Stop the line when a part is out of tolerance.",
     "check": {
      "if": [
       [
        "off_mm",
        ">",
        0.5
       ],
       [
        "second_off_mm",
        ">",
        0.5
       ]
      ],
      "then": [
       "line",
       "=",
       "stopped"
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "Stop at once, supervisor restarts",
     "rules": [
      {
       "if": [
        [
         "off_mm",
         ">",
         0.5
        ]
       ],
       "then": {
        "line": "stopped",
        "restart_by": "supervisor"
       },
       "say": "Line stopped. Call a supervisor.",
       "means": "One bad measurement stops the line until a supervisor restarts it."
      },
      {
       "if": [],
       "then": {
        "line": "running",
        "restart_by": "none"
       },
       "say": "Part passed. Line keeps running.",
       "means": "Parts within 0.5 mm pass."
      }
     ]
    },
    {
     "id": "B",
     "name": "Stop, worker clears and restarts",
     "rules": [
      {
       "if": [
        [
         "off_mm",
         ">",
         0.5
        ]
       ],
       "then": {
        "line": "stopped",
        "restart_by": "worker"
       },
       "say": "Line stopped. Remove the part, then restart.",
       "means": "One bad measurement stops the line, and the worker may restart it after removing the part."
      },
      {
       "if": [],
       "then": {
        "line": "running",
        "restart_by": "none"
       },
       "say": "Part passed. Line keeps running.",
       "means": "Parts within 0.5 mm pass."
      }
     ]
    },
    {
     "id": "C",
     "name": "Measure twice before stopping",
     "rules": [
      {
       "if": [
        [
         "off_mm",
         ">",
         0.5
        ],
        [
         "second_off_mm",
         ">",
         0.5
        ]
       ],
       "then": {
        "line": "stopped",
        "restart_by": "supervisor"
       },
       "say": "Confirmed bad part. Line stopped.",
       "means": "A part counts as bad only if a second measurement agrees, and a supervisor restarts the line."
      },
      {
       "if": [],
       "then": {
        "line": "running",
        "restart_by": "none"
       },
       "say": "Part passed. Line keeps running.",
       "means": "A part that measures within 0.5 mm on either try passes."
      }
     ]
    }
   ]
  }
 },
 "transfer": {
  "text": "Hold large transfers for a check.",
  "table": {
   "can_play": true,
   "actor": "Customer",
   "action": "Send money",
   "facts": {
    "amount": "dollars in this transfer",
    "day_total": "dollars sent today, counting this transfer",
    "new_payee": "true if the customer has never paid this person before"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Maya sends her builder $6,000 after sending him $7,000 earlier today.",
     "facts": {
      "amount": 6000,
      "day_total": 13000,
      "new_payee": false
     }
    },
    {
     "id": "s2",
     "text": "Tom sends $2,000 to a seller he has never paid before.",
     "facts": {
      "amount": 2000,
      "day_total": 2000,
      "new_payee": true
     }
    },
    {
     "id": "s3",
     "text": "Jay sends $15,000 to his landlord, whom he has paid many times.",
     "facts": {
      "amount": 15000,
      "day_total": 15000,
      "new_payee": false
     }
    },
    {
     "id": "s4",
     "text": "Priya sends her friend Alex $200 for dinner, as she often does.",
     "facts": {
      "amount": 200,
      "day_total": 200,
      "new_payee": false
     }
    },
    {
     "id": "s5",
     "text": "Sam sends $12,000 to a car dealer they have never paid before.",
     "facts": {
      "amount": 12000,
      "day_total": 12000,
      "new_payee": true
     }
    }
   ],
   "results": {
    "status": "whether the money is sent or held",
    "checker": "who must check before held money goes: none, sender or staff"
   },
   "lines": [
    {
     "quote": "Hold large transfers for a check.",
     "check": {
      "if": [
       [
        "amount",
        ">=",
        10000
       ]
      ],
      "then": [
       "status",
       "=",
       "held"
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "Each big transfer, staff check",
     "rules": [
      {
       "if": [
        [
         "amount",
         ">=",
         10000
        ]
       ],
       "then": {
        "status": "held",
        "checker": "staff"
       },
       "say": "Held. Our staff will check it.",
       "means": "Any single transfer of $10,000 or more waits for a staff member to approve it."
      },
      {
       "if": [],
       "then": {
        "status": "sent",
        "checker": "none"
       },
       "say": "Money sent.",
       "means": "Smaller transfers go at once."
      }
     ]
    },
    {
     "id": "B",
     "name": "Daily total counts",
     "rules": [
      {
       "if": [
        [
         "day_total",
         ">=",
         10000
        ]
       ],
       "then": {
        "status": "held",
        "checker": "staff"
       },
       "say": "Held. Today's total needs a staff check.",
       "means": "A transfer waits for staff once the day's total reaches $10,000."
      },
      {
       "if": [],
       "then": {
        "status": "sent",
        "checker": "none"
       },
       "say": "Money sent.",
       "means": "Transfers go at once while the day's total is under $10,000."
      }
     ]
    },
    {
     "id": "C",
     "name": "Lower limit for new people",
     "rules": [
      {
       "if": [
        [
         "amount",
         ">=",
         10000
        ]
       ],
       "then": {
        "status": "held",
        "checker": "staff"
       },
       "say": "Held. Our staff will check it.",
       "means": "Any transfer of $10,000 or more waits for staff."
      },
      {
       "if": [
        [
         "new_payee",
         "=",
         true
        ],
        [
         "amount",
         ">=",
         1000
        ]
       ],
       "then": {
        "status": "held",
        "checker": "staff"
       },
       "say": "Held. New person, so staff will check.",
       "means": "For someone never paid before, $1,000 or more already counts as large."
      },
      {
       "if": [],
       "then": {
        "status": "sent",
        "checker": "none"
       },
       "say": "Money sent.",
       "means": "All other transfers go at once."
      }
     ]
    },
    {
     "id": "D",
     "name": "Sender confirms it themselves",
     "rules": [
      {
       "if": [
        [
         "amount",
         ">=",
         10000
        ]
       ],
       "then": {
        "status": "held",
        "checker": "sender"
       },
       "say": "Held. Enter the code we texted you.",
       "means": "A transfer of $10,000 or more waits until the sender confirms it with a texted code."
      },
      {
       "if": [],
       "then": {
        "status": "sent",
        "checker": "none"
       },
       "say": "Money sent.",
       "means": "Smaller transfers go at once."
      }
     ]
    }
   ]
  }
 },
 "service": {
  "text": "Tell drivers when their car is due a service.",
  "table": {
   "can_play": true,
   "actor": "Car app",
   "action": "Check service",
   "facts": {
    "days_left": "days until the service date; below zero means the date has passed",
    "miles_left": "miles until the service mileage; below zero means it has been passed",
    "booked": "true if the driver has already booked the service"
   },
   "situations": [
    {
     "id": "s1",
     "text": "Maya's car is due in 20 days or 3,000 miles. Nothing is booked.",
     "facts": {
      "days_left": 20,
      "miles_left": 3000,
      "booked": false
     }
    },
    {
     "id": "s2",
     "text": "Tom's service date passed 5 days ago, with 2,000 miles to spare. Nothing is booked.",
     "facts": {
      "days_left": -5,
      "miles_left": 2000,
      "booked": false
     }
    },
    {
     "id": "s3",
     "text": "Jay's car is 200 miles past its service mileage, 100 days before the date. Nothing booked.",
     "facts": {
      "days_left": 100,
      "miles_left": -200,
      "booked": false
     }
    },
    {
     "id": "s4",
     "text": "Priya's car has 300 miles and 60 days left before its service. Nothing is booked.",
     "facts": {
      "days_left": 60,
      "miles_left": 300,
      "booked": false
     }
    },
    {
     "id": "s5",
     "text": "Sam's service date passed 2 days ago, but Sam has already booked the garage.",
     "facts": {
      "days_left": -2,
      "miles_left": 1500,
      "booked": true
     }
    },
    {
     "id": "s6",
     "text": "Alex's car has 200 days and 5,000 miles left before its service.",
     "facts": {
      "days_left": 200,
      "miles_left": 5000,
      "booked": false
     }
    }
   ],
   "results": {
    "message": "what the driver is told: none, soon or due",
    "repeats": "true if the reminder comes back every day"
   },
   "lines": [
    {
     "quote": "Tell drivers when their car is due a service.",
     "check": {
      "if": [
       [
        "days_left",
        "<",
        0
       ]
      ],
      "then": [
       "message",
       "=",
       "due"
      ]
     }
    },
    {
     "quote": "Tell drivers when their car is due a service.",
     "check": {
      "if": [
       [
        "miles_left",
        "<",
        0
       ]
      ],
      "then": [
       "message",
       "=",
       "due"
      ]
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "Tell once, when it's due",
     "rules": [
      {
       "if": [
        [
         "days_left",
         "<=",
         0
        ]
       ],
       "then": {
        "message": "due",
        "repeats": false
       },
       "say": "Your car is due a service.",
       "means": "Drivers are told once, when the service date arrives."
      },
      {
       "if": [
        [
         "miles_left",
         "<=",
         0
        ]
       ],
       "then": {
        "message": "due",
        "repeats": false
       },
       "say": "Your car is due a service.",
       "means": "Drivers are told once, when the service mileage is reached."
      },
      {
       "if": [],
       "then": {
        "message": "none",
        "repeats": false
       },
       "say": "Nothing happens yet.",
       "means": "Drivers hear nothing before the service is due."
      }
     ]
    },
    {
     "id": "B",
     "name": "Warn ahead of time",
     "rules": [
      {
       "if": [
        [
         "days_left",
         "<=",
         0
        ]
       ],
       "then": {
        "message": "due",
        "repeats": false
       },
       "say": "Your car is due a service.",
       "means": "Drivers are told when the service date arrives."
      },
      {
       "if": [
        [
         "miles_left",
         "<=",
         0
        ]
       ],
       "then": {
        "message": "due",
        "repeats": false
       },
       "say": "Your car is due a service.",
       "means": "Drivers are told when the service mileage is reached."
      },
      {
       "if": [
        [
         "days_left",
         "<=",
         30
        ]
       ],
       "then": {
        "message": "soon",
        "repeats": false
       },
       "say": "Service due in {days_left} days.",
       "means": "Drivers are warned 30 days before the date."
      },
      {
       "if": [
        [
         "miles_left",
         "<=",
         500
        ]
       ],
       "then": {
        "message": "soon",
        "repeats": false
       },
       "say": "Service due in {miles_left} miles.",
       "means": "Drivers are warned 500 miles before the mileage."
      },
      {
       "if": [],
       "then": {
        "message": "none",
        "repeats": false
       },
       "say": "Nothing happens yet.",
       "means": "Drivers hear nothing while the service is far off."
      }
     ]
    },
    {
     "id": "C",
     "name": "Remind daily until booked",
     "rules": [
      {
       "if": [
        [
         "booked",
         "=",
         false
        ],
        [
         "days_left",
         "<=",
         0
        ]
       ],
       "then": {
        "message": "due",
        "repeats": true
       },
       "say": "Service due. Reminding daily until booked.",
       "means": "After the service date, drivers are reminded every day until they book."
      },
      {
       "if": [
        [
         "booked",
         "=",
         false
        ],
        [
         "miles_left",
         "<=",
         0
        ]
       ],
       "then": {
        "message": "due",
        "repeats": true
       },
       "say": "Service due. Reminding daily until booked.",
       "means": "After the service mileage, drivers are reminded every day until they book."
      },
      {
       "if": [
        [
         "days_left",
         "<=",
         0
        ]
       ],
       "then": {
        "message": "due",
        "repeats": false
       },
       "say": "Your car is due a service.",
       "means": "Drivers who have booked are told only once."
      },
      {
       "if": [
        [
         "miles_left",
         "<=",
         0
        ]
       ],
       "then": {
        "message": "due",
        "repeats": false
       },
       "say": "Your car is due a service.",
       "means": "Drivers who have booked are told only once."
      },
      {
       "if": [],
       "then": {
        "message": "none",
        "repeats": false
       },
       "say": "Nothing happens yet.",
       "means": "Drivers hear nothing before the service is due."
      }
     ]
    }
   ]
  }
 },
 "salesreport": {
  "text": "Make the monthly sales report look more professional.",
  "table": {
   "can_play": false,
   "why_not": "It only asks for a change of looks to a document.",
   "actor": "",
   "action": "",
   "facts": {},
   "situations": [],
   "results": {},
   "lines": [],
   "readings": []
  }
 },
 "share": {
  "text": "Hide the \"Share With\" Field at Customer Portal Fields\nHide the \"Share with\" field from the Portal. This is not necessarily Mandatory for users. It sends annoying emails to all organization member. Please add an option to hide it as this is confusing to the users.",
  "table": {
   "can_play": true,
   "real": true,
   "actor": "Customer",
   "action": "Create request",
   "facts": {
    "hidden": "the Share with field is hidden",
    "auto_share": "the project setting shares new requests with the company",
    "picked_share": "the customer chose their company in Share with"
   },
   "results": {
    "company_sees": "coworkers can see the request",
    "company_emailed": "coworkers get an email"
   },
   "situations": [
    {
     "id": "s2",
     "text": "Share with is hidden, automatic sharing is on, and Hal asks about his salary",
     "facts": {
      "hidden": true,
      "auto_share": true,
      "picked_share": false
     }
    },
    {
     "id": "s4",
     "text": "Share with is shown and Jan picks the company of 12 people",
     "facts": {
      "hidden": false,
      "auto_share": false,
      "picked_share": true
     }
    },
    {
     "id": "s5",
     "text": "Share with is shown and Kit leaves the request unshared",
     "facts": {
      "hidden": false,
      "auto_share": false,
      "picked_share": false
     }
    }
   ],
   "readings": [
    {
     "id": "A",
     "name": "Hidden means private",
     "rules": [
      {
       "if": [
        [
         "picked_share",
         "=",
         true
        ]
       ],
       "then": {
        "company_sees": true,
        "company_emailed": true
       },
       "say": "Shared with your company",
       "means": "Choosing the company shares the request and emails them."
      },
      {
       "if": [],
       "then": {
        "company_sees": false,
        "company_emailed": false
       },
       "say": "Only you can see this",
       "means": "When Share with is hidden, the request is not shared."
      }
     ]
    },
    {
     "id": "B",
     "name": "Project setting still shares",
     "rules": [
      {
       "if": [
        [
         "picked_share",
         "=",
         true
        ]
       ],
       "then": {
        "company_sees": true,
        "company_emailed": true
       },
       "say": "Shared with your company",
       "means": "Choosing the company shares the request and emails them."
      },
      {
       "if": [
        [
         "hidden",
         "=",
         true
        ],
        [
         "auto_share",
         "=",
         true
        ]
       ],
       "then": {
        "company_sees": true,
        "company_emailed": true
       },
       "say": "Shared with your company",
       "means": "Hiding the field does not stop automatic sharing or its emails."
      },
      {
       "if": [],
       "then": {
        "company_sees": false,
        "company_emailed": false
       },
       "say": "Only you can see this",
       "means": "Otherwise the request stays private."
      }
     ]
    },
    {
     "id": "C",
     "name": "Share quietly, no email",
     "rules": [
      {
       "if": [
        [
         "picked_share",
         "=",
         true
        ]
       ],
       "then": {
        "company_sees": true,
        "company_emailed": true
       },
       "say": "Shared with your company",
       "means": "Choosing the company shares the request and emails them."
      },
      {
       "if": [
        [
         "hidden",
         "=",
         true
        ],
        [
         "auto_share",
         "=",
         true
        ]
       ],
       "then": {
        "company_sees": true,
        "company_emailed": false
       },
       "say": "Visible to your company, no emails",
       "means": "With the field hidden, automatic sharing gives access but sends no email."
      },
      {
       "if": [],
       "then": {
        "company_sees": false,
        "company_emailed": false
       },
       "say": "Only you can see this",
       "means": "Otherwise the request stays private."
      }
     ]
    }
   ],
   "lines": []
  }
 }
};
