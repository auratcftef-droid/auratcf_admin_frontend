# Admin App Component Structure

## 📁 **CORE INFRASTRUCTURE**

### **🏗️ Layout & Structure**
```
components/
├── layouts/
│   ├── AdminLayout.tsx          # Main admin dashboard layout
│   ├── PageShell.tsx           # Page wrapper component
│   └── SectionLayout.tsx       # Section-specific layouts
├── layout/
│   └── index.ts               # Layout exports
├── error-boundary.tsx         # Global error handling
├── protected-route.tsx        # Authentication wrapper
└── route-guard.tsx            # Route access control
```

### **🎨 Theme & Providers**
```
components/
├── theme-provider.tsx          # Theme context & switching
├── language-provider.tsx       # Internationalization
└── auth/
    └── with-auth-client.tsx    # Authentication wrapper
```

---

## 🎯 **UI FOUNDATION**

### **🧩 Base UI Components**
```
components/ui/
├── button.tsx                  # Primary/secondary buttons
├── input.tsx                   # Form inputs
├── textarea.tsx                # Text areas
├── label.tsx                   # Form labels
├── card.tsx                    # Content cards
├── badge.tsx                   # Status badges
├── avatar.tsx                  # User avatars
├── separator.tsx               # Visual separators
├── skeleton.tsx                # Loading placeholders
└── index.ts                    # UI exports
```

### **📊 Data Display**
```
components/ui/
├── table.tsx                   # Data tables
├── pagination.tsx             # Pagination controls
├── chart.tsx                   # Charts & graphs
├── progress.tsx                # Progress indicators
├── breadcrumb.tsx              # Navigation breadcrumbs
├── calendar.tsx                # Calendar components
└── pricing.tsx                 # Pricing displays
```

### **🎭 Interactive Components**
```
components/ui/
├── dialog.tsx                  # Modal dialogs
├── drawer.tsx                  # Slide-out panels
├── dropdown-menu.tsx           # Dropdown menus
├── context-menu.tsx            # Right-click menus
├── popover.tsx                 # Hover popovers
├── tooltip.tsx                 # Tooltips
├── alert.tsx                   # Alert messages
├── alert-dialog.tsx            # Confirmation dialogs
├── toast.tsx                   # Toast notifications
└── toaster.tsx                 # Toast container
```

### **🎛️ Form Controls**
```
components/ui/
├── checkbox.tsx                # Checkboxes
├── radio-group.tsx             # Radio button groups
├── switch.tsx                  # Toggle switches
├── select.tsx                   # Dropdown selects
├── slider.tsx                  # Range sliders
├── toggle.tsx                  # Toggle buttons
├── toggle-group.tsx            # Button groups
├── input-otp.tsx               # OTP inputs
└── form.tsx                    # Form wrapper
```

### **🎪 Advanced UI**
```
components/ui/
├── accordion.tsx               # Expandable sections
├── tabs.tsx                    # Tab navigation
├── collapsible.tsx             # Collapsible content
├── scroll-area.tsx             # Custom scrollbars
├── resizable.tsx               # Resizable elements
├── hover-card.tsx              # Hover cards
├── aspect-ratio.tsx            # Aspect ratio containers
├── carousel.tsx                # Image carousels
├── sidebar.tsx                 # Navigation sidebars
├── navigation-menu.tsx         # Navigation menus
├── menubar.tsx                 # Menu bars
├── command.tsx                 # Command palette
└── sheet.tsx                   # Bottom sheets
```

---

## 📱 **FEATURE COMPONENTS**

### **👤 User Management**
```
components/
├── profile-image-upload.tsx    # Profile picture uploads
├── role-guard.tsx              # Role-based access
├── level-access-control.tsx    # Permission levels
└── subscription-access.tsx    # Subscription gates
```

### **💬 Messaging & Communication**
```
components/
├── MessengerOverlay.tsx         # Full messaging interface
├── UnifiedMessagingPage.tsx    # Unified messaging view
├── MessageContextMenu.tsx      # Message options
├── MessageIcon.tsx             # Message indicators
├── chat-panel.tsx              # Chat interface
├── notification-center.tsx      # Notification hub
├── notification-indicator.tsx  # Notification badges
├── IncomingCallNotification.tsx # Call alerts
├── GlobalCallNotification.tsx   # Global call UI
└── OneOnOneVideoCall.tsx       # Video calling
```

### **🎥 Video & Media**
```
components/
├── tutor-video-session.tsx     # Tutor video sessions
├── student-video-session.tsx   # Student video sessions
├── professional-media-player.tsx # Media player
├── video-grid.tsx              # Video grid layouts
├── live-session-controls.tsx   # Live session controls
├── live-sessions.tsx           # Live session management
├── participants-panel.tsx       # Participant management
├── whiteboard-panel.tsx        # Interactive whiteboard
├── interactive-whiteboard.tsx   # Whiteboard features
└── audio-player.tsx            # Audio playback
```

### **🤖 AI & Learning**
```
components/
├── ai-assistant.tsx            # Main AI assistant
├── ai-chat-assistant.tsx       # AI chat interface
├── ai-live-assistant.tsx       # Live AI help
├── ai-content-suggestions.tsx  # AI content recommendations
├── ai-session-insights.tsx     # Session analytics
├── FloatingAiAssistant.tsx     # Floating AI widget
├── smart-recommendations.tsx   # Smart content suggestions
├── learning-insights-dashboard.tsx # Learning analytics
├── learning-progress.tsx       # Progress tracking
└── predictive-analytics-dashboard.tsx # Predictive insights
```

### **📚 Content & Courses**
```
components/
├── UnifiedCourseCard.tsx        # Course cards
├── UnifiedTestCard.tsx          # Test cards
├── course-explorer.tsx          # Course browsing
├── theme-aware-course-card.tsx # Themed course cards
├── tests-panel.tsx              # Test management
├── tcf-tef-access.tsx           # TCF/TEF access
└── simulation-preview-modal.tsx  # Simulation previews
```

### **📁 File Management**
```
components/
├── file-browser.tsx             # File browsing
├── enhanced-file-browser.tsx     # Advanced file browser
├── file-manager-dashboard.tsx    # File management dashboard
├── file-analytics-dashboard.tsx  # File analytics
├── file-sharing-system.tsx      # File sharing
├── file-collaboration.tsx       # File collaboration
├── file-version-control.tsx      # Version management
├── file-tagging-system.tsx      # File tagging
├── file-viewer.tsx              # File viewing
├── enhanced-media-viewer.tsx     # Media viewing
├── pdf-viewer.tsx                # PDF viewing
├── enhanced-pdf-viewer.tsx      # Advanced PDF viewer
├── folder-browser.tsx            # Folder navigation
├── upload-progress-card.tsx      # Upload progress
└── file-upload-widget.tsx        # Upload interface
```

### **🎯 Dashboard & Analytics**
```
components/
├── smart-dashboard.tsx           # Smart dashboard
├── hero-dashboard.tsx           # Hero dashboard
├── cross-section-dashboard.tsx   # Cross-section analytics
├── enhanced-analytics-dashboard.tsx # Advanced analytics
├── automated-reporting-dashboard.tsx # Automated reports
├── french-learning-analytics.tsx # Learning analytics
├── session-analytics.tsx        # Session analytics
├── web-vitals-widget.tsx         # Performance metrics
└── circular-progress-counter.tsx # Progress counters
```

---

## 🎨 **SPECIALIZED COMPONENTS**

### **🎭 Interactive Features**
```
components/
├── EmojiPicker.tsx              # Emoji selection
├── VoiceRecorder.tsx            # Voice recording
├── audio-recorder.tsx           # Audio capture
├── like-button.tsx              # Like interactions
├── social-feed-widget.tsx        # Social feeds
├── post-card.tsx                # Post displays
└── chameleon-feed.tsx           # Adaptive feeds
```

### **🎪 Marketing & UX**
```
components/
├── enhanced-hero.tsx            # Hero sections
├── hero.tsx                     # Basic hero
├── free-trial-banner.tsx        # Trial promotions
├── free-trial-teaser.tsx        # Trial teasers
├── upsell.tsx                   # Upsell prompts
├── promo-ribbon.tsx             # Promotional ribbons
├── student-testimonials.tsx     # Student reviews
├── animated-success-stories.tsx # Success stories
└── elegant-carousel.tsx         # Image carousels
```

### **🔧 Utility Components**
```
components/
├── EmeraldLoader.tsx            # Loading spinner
├── session-skeleton.tsx         # Session loading
├── chunk-error-handler.tsx      # Error handling
├── page-shell.tsx               # Page wrapper
├── breadcrumb-navigation.tsx     # Navigation
├── unified-navigation.tsx       # Unified navigation
├── unified-search.tsx           # Search interface
├── advanced-search-filter.tsx   # Advanced search
├── simulation-header.tsx        # Simulation headers
├── session-header.tsx           # Session headers
├── exam-mode-indicator.tsx      # Exam mode UI
├── live-banner.tsx              # Live banners
└── personalized-greeting.tsx    # Personalized greetings
```

### **🎨 Visual & Animation**
```
components/
├── aura-logo.tsx                # Brand logo
├── GlobeAnimation.tsx          # Globe animations
├── zuyd-animation.tsx           # Custom animations
├── floating-paths.tsx           # Floating animations
├── floating-testimonials.tsx    # Testimonial animations
├── AchievementPopup.tsx         # Achievement notifications
├── XPNotification.tsx           # XP notifications
├── SolutionWidget.tsx           # Solution displays
└── simulation-waiting-page.tsx  # Waiting screens
```

---

## 📱 **VIEW COMPONENTS**

### **📊 Dashboard Views**
```
components/views/dashboard/
├── DashboardView.tsx            # Main dashboard
├── StatsOverview.tsx            # Statistics overview
├── RecentActivities.tsx         # Recent activity feed
├── LiveSessionsWidget.tsx       # Live sessions widget
├── RevenueChart.tsx             # Revenue charts
├── TeachingPerformance.tsx      # Teaching metrics
└── TopInstructors.tsx           # Top instructors list
```

### **👥 User Views**
```
components/views/users/
└── UsersView.tsx                # User management view
```

---

## 🧩 **ATOMS & MODULES**

### **⚛️ Atomic Components**
```
components/atoms/
├── Button.tsx                   # Button atoms
├── Input.tsx                    # Input atoms
├── Icon.tsx                     # Icon atoms
├── Text.tsx                     # Text atoms
├── Badge.tsx                    # Badge atoms
├── Avatar.tsx                   # Avatar atoms
├── Skeleton.tsx                # Loading atoms
├── Separator.tsx                # Separator atoms
└── index.ts                     # Atom exports
```

### **🔧 Feature Modules**
```
components/modules/
├── auth/                        # Authentication modules
├── dashboard/                   # Dashboard modules
├── messaging/                   # Messaging modules
├── video/                       # Video modules
├── ai/                          # AI modules
├── files/                       # File modules
├── analytics/                   # Analytics modules
├── courses/                     # Course modules
└── shared/                      # Shared modules
```

---

## 🎯 **RECOMMENDED RESTRUCTURE**

Based on this analysis, here's the recommended clean structure:

```
src/components/
├── ui/                          # Base UI components (58 files) ✅
├── layouts/                     # Layout components ✅
├── features/                    # Feature-specific components
│   ├── auth/                    # Authentication
│   ├── dashboard/               # Dashboard features
│   ├── messaging/               # Messaging system
│   ├── video/                   # Video & media
│   ├── ai/                      # AI features
│   ├── files/                   # File management
│   ├── courses/                 # Course management
│   └── analytics/               # Analytics
├── views/                       # Page views ✅
│   ├── dashboard/               # Dashboard views
│   └── users/                   # User views
├── shared/                      # Shared utilities
│   ├── providers/               # Context providers
│   ├── hooks/                   # Custom hooks
│   └── utils/                   # Utility functions
└── lib/                         # External libraries
    ├── icons/                   # Icon components
    └── charts/                  # Chart components
```

This structure provides:
- **Clear separation** of concerns
- **Scalable organization** 
- **Easy navigation** and maintenance
- **Logical grouping** of related components
