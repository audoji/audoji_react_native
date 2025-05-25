# Audoji React Native Migration PRD

## 1. Project Overview
### 1.1 Purpose
This document outlines the plan to migrate the existing iOS Audoji application to React Native while maintaining its core functionality and user experience.

### 1.2 Background
The current Audoji application is built using native iOS (Swift) with an iMessage extension. The migration to React Native aims to improve development efficiency, enable cross-platform capabilities, and modernize the codebase while maintaining the existing feature set.

## 2. Project Scope

### 2.1 In Scope
- Migration of main application to React Native
- Implementation of core features from existing iOS app
- Removal of Anonymous functionality.
- Maintenance of iMessage extension in native iOS
- Shared business logic between main app and extension
- Data migration and synchronization
- UI/UX consistency with existing app

### 2.2 Out of Scope
- Android platform support (future consideration)
- New feature development
- Backend system changes
- User data migration

## 3. Technical Requirements

### 3.1 Backend Integration
- **Existing Backend API** - The React Native app will connect to the existing Node.js/Express backend
- **Base URL Configuration** - Environment-specific API endpoint configuration
- **Authentication** - JWT-based authentication system already implemented
- **File Storage** - S3 for audio files, Cloudinary for images
- **AI Integration** - OpenAI for audio transcription and vector search embeddings

### 3.2 Development Environment
- Node.js and npm
- React Native CLI
- Xcode
- iOS Simulator
- Git for version control

### 3.3 Project Structure
```
AudojiReactNative/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── AudioPlayer/     # Audio playback controls
│   │   ├── AudojiCard/      # Individual audio clip card
│   │   ├── CategoryTabs/    # Filter tabs (BRB, BREAK-UP, etc.)
│   │   ├── SearchBar/       # Search functionality
│   │   └── common/          # Shared UI components
│   ├── screens/             # Main app screens
│   │   ├── auth/            # Authentication flows
│   │   │   ├── OnboardingScreen.tsx
│   │   │   ├── SignUpScreen.tsx
│   │   │   └── LoginScreen.tsx
│   │   ├── main/            # Core app screens
│   │   │   ├── LibraryScreen.tsx
│   │   │   ├── CreateScreen.tsx
│   │   │   ├── SoundboardScreen.tsx
│   │   │   └── SettingsScreen.tsx
│   │   └── modals/          # Modal screens
│   │       └── iMessageInfoModal.tsx
│   ├── navigation/          # Navigation configuration
│   │   ├── AuthNavigator.tsx
│   │   ├── MainNavigator.tsx
│   │   └── RootNavigator.tsx
│   ├── services/            # API and business logic
│   │   ├── api/             # Backend API calls
│   │   ├── audio/           # Audio management
│   │   └── storage/         # Local storage management
│   ├── models/              # Data models and types
│   │   ├── User.ts
│   │   ├── Audoji.ts
│   │   └── Category.ts
│   ├── hooks/               # Custom React hooks
│   │   ├── useAudio.ts
│   │   ├── useAuth.ts
│   │   └── useSearch.ts
│   ├── utils/               # Helper functions
│   │   ├── constants.ts
│   │   ├── validation.ts
│   │   └── permissions.ts
│   └── assets/              # Static assets
│       ├── images/
│       ├── fonts/
│       └── audio/
├── ios/                     # Native iOS code
│   ├── AudojiReactNative/   # Main app
│   ├── iMessageExtension/   # Existing iMessage extension (minimal changes needed)
│   │   ├── MessagesViewController.swift      # Main controller (90% reusable)
│   │   ├── AudojiKeyboardTableCell.swift    # Table cell UI (100% reusable)
│   │   ├── AudojiKeyboardTableCell.xib      # Cell layout (100% reusable)
│   │   ├── AudojiModel.swift                # Data models (100% reusable)
│   │   ├── PlaySoundViewController.swift    # Audio playback (95% reusable)
│   │   └── Info.plist                       # Extension config
│   └── Shared/              # Shared services between RN app and extension
│       ├── AudojiAPIService.swift           # Shared API calls
│       ├── AudioPlayerService.swift         # Shared audio management
│       └── DataModels.swift                 # Shared data structures
├── android/                 # Android code (future)
└── shared/                  # Shared business logic
    ├── models/              # Shared data models
    ├── services/            # Shared services
    └── utils/               # Shared utilities
```

### 3.4 Dependencies
- **API & Networking:**
  - Axios (HTTP client for API communication)
  - React Query or SWR (data fetching and caching)
  - React Native NetInfo (network state monitoring)
  - React Native Keychain (secure token storage)
  
- **Navigation & UI:**
  - React Navigation (stack, tab, modal navigation)
  - React Native Paper or Native Base (UI components)
  - React Native Vector Icons
  - React Native Linear Gradient
  
- **Audio & Media:**
  - React Native Track Player (audio playback and streaming)
  - React Native Audio Recorder Player (recording)
  - React Native Sound (audio management)
  - React Native Document Picker (file selection)
  
- **Data & Storage:**
  - AsyncStorage (simple key-value storage)
  - React Native MMKV (high-performance storage)
  - Redux Toolkit (state management)
  - Redux Persist (state persistence)
  
- **Social & Sharing:**
  - React Native Share (sharing functionality)
  - React Native URL Scheme (deep linking)
  - React Native In App Browser (web view integration)
  
- **Forms & Input:**
  - React Hook Form (form management)
  - React Native Dropdown Picker
  - React Native Country Picker
  - Yup (validation schema)
  
- **Development & Quality:**
  - TypeScript
  - ESLint and Prettier
  - React Native Testing Library
  - Detox (E2E testing)
  - Flipper (debugging)
  
- **Performance & Monitoring:**
  - React Native Analytics (usage tracking)

## 4. Feature Requirements

### 4.1 Core Features
1. **Authentication & User Management**
   - **API Endpoints Available:**
     - `POST /auth/register` - User registration with email, phone, personal details
     - `POST /auth/login` - JWT-based authentication
     - `POST /auth/forgot-password` - Password reset with email verification
     - `POST /auth/reset-password` - Password reset with verification code
     - `GET /auth/me` - Get current user profile
     - `PUT /auth/profile` - Update profile with social media links
     - `POST /auth/avatar` - Upload profile avatar to Cloudinary
     - `PUT /auth/change-password` - Change password
     - `DELETE /auth/account` - Delete user account
   
   - **Frontend Implementation:**
     - Onboarding flow with quick questions (Year of Birth, Country)
     - Account creation form with validation
     - Social media handle integration
     - Password reset flow

2. **Audoji Library & Discovery**
   - **API Endpoints Available:**
     - `GET /audojis` - Get all audojis with search, pagination, favorites
     - `GET /audojis/:id` - Get specific audoji details
     - `GET /audojis/categories` - Get distinct mood categories
     - `GET /audojis/my` - Get user's created audojis
     - `GET /artists` - Get all artists
     - `GET /artists/audojis` - Get specific artist's audojis
   
   - **Frontend Implementation:**
     - Search with AI-powered vector search
     - Category filtering (BRB, BREAK-UP, etc.)
     - Infinite scrolling with pagination
     - Audio playback with progress tracking
     - Artist discovery and browsing

3. **Audio Recording & Creation**
   - **API Endpoints Available:**
     - `POST /recording/upload` - Upload audio, convert to MP3, transcribe with OpenAI
     - `POST /audoji` - Create new audoji
     - `DELETE /audoji/:id` - Remove audoji
   
   - **Frontend Implementation:**
     - Audio recording with React Native Audio Recorder
     - Automatic transcription display
     - Audio preview before publishing
     - Title and metadata entry
     - Publish to personal soundboard or public library

4. **Favorites & Personal Soundboard**
   - **API Endpoints Available:**
     - `POST /favorite/:userId/:audojiId` - Add audoji to favorites
     - `DELETE /favorite/:userId/:audojiId` - Remove from favorites
   
   - **Frontend Implementation:**
     - Heart/favorite button on each audoji
     - Personal soundboard with mood filtering
     - Swipe-to-remove functionality
     - Organize favorites by categories

5. **Analytics & Tracking**
   - **API Endpoints Available:**
     - `POST /listen/:userId/:audojiId` - Record listen event
     - `POST /share/:userId/:audojiId` - Record share event
     - `GET /analytics/totals` - Get user's total stats
     - `GET /analytics/charts` - Get analytics charts data
     - `GET /analytics/countries` - Get country demographics
     - `GET /analytics/ages` - Get age demographics
   
   - **Frontend Implementation:**
     - Automatic tracking of plays and shares

6. **Anonymous User Support**
    - **Frontend Implementation:**
     - Guest mode. Account without attached email or phone. But still need a way to uniquely identify them.
     - Still need to be able to favorite, but no other soundbaords or recordnings.
     - Access to public audojis only
     - Seamless upgrade to full account

7. **Social Features & Events**
   - **API Endpoints Available:**
     - `GET /event/:id` - Get event details
     - `GET /events` - Get user's events
     - `POST /event` - Create new event
   
   - **Frontend Implementation:**
     - Event discovery and participation
     - Social sharing capabilities

8. **iMessage Extension**
   - **Existing Code Reuse Opportunities:**
     The current iOS iMessage extension (`MessagesViewController.swift`) provides a solid foundation that can be largely reused with minimal modifications:

     **API Integration (90% Reusable):**
     ```swift
     // Current API call structure can be maintained
     func fetchDataFromAPI(search: String? = "") {
         guard let url = URL(string: "\(AppConstants.baseURL)/audojis?search=\(search!)&limit=50") else {
             return
         }
         // Existing URLSession implementation works perfectly
     }
     ```

     **Data Models (100% Reusable):**
     ```swift
     // These models are already optimized for the API
     struct AudojiManager: Codable {
         let data: AudojiTotalData
     }
     
     struct ReformatAudojiUpdate: Hashable {
         var title: String
         var audojiUrl: String
         let artist: String
         let lyric: String
         let coverImage: String
         var isPlaying: Bool
         var isFavourite: Bool
         var id: String
     }
     ```

     **Audio Playback (95% Reusable):**
     ```swift
     // Current AVAudioPlayer implementation works well
     func playAudoji(sender: Int) {
         let urlstring = audojiArray[selectedBtn].audojiUrl
         URLSession.shared.dataTask(with: url) { (data, response, error) in
             guard let audojiData = data else { return }
             DispatchQueue.main.async {
                 self.player = try! AVAudioPlayer(data: audojiData)
                 self.player.delegate = self
                 self.player.play()
             }
         }.resume()
     }
     ```

     **Search Functionality (100% Reusable):**
     ```swift
     // Current search implementation with debouncing
     func searchBar(_ searchBar: UISearchBar, textDidChange searchText: String) {
         if(searchBar.text?.count == 0) {
             fetchDataFromAPI()
         }
     }
     
     func searchBarSearchButtonClicked(_ searchBar: UISearchBar) {
         guard let query = searchBar.text, !query.isEmpty else { return }
         fetchDataFromAPI(search: query)
     }
     ```

     **Pagination (100% Reusable):**
     ```swift
     // Current infinite scroll implementation
     func scrollViewDidScroll(_ scrollView: UIScrollView) {
         let offsetY = scrollView.contentOffset.y
         let contentHeight = scrollView.contentSize.height
         let height = scrollView.frame.size.height
         
         if offsetY > contentHeight - height {
             loadMoreFromAPI(onLoadmore: nextPage)
         }
     }
     ```

   - **Simple Interface Design (Existing UI):**
     - Current search bar with custom styling already implemented
     - Clean table view with `AudojiKeyboardTableCell` showing lyric text and play button
     - Minimal UI that matches iMessage aesthetic
     - Play/stop button states already handled
     - Empty state handling already implemented

   - **Core Functionality (Already Working):**
     - Browse available Audojis using `/audojis` endpoint
     - Search functionality with backend integration
     - Tap-to-send audio clips via URL sharing: `https://www.audojiapp.com/single-audoji?search={audoji_id}`
     - Audio preview with play/stop controls
     - Infinite scrolling with pagination
     - No user account required for basic usage

   - **Required Modifications (Minimal):**
     ```swift
     // 1. Update base URL configuration for React Native app
     struct AppConstants {
         static let baseURL = "https://audoji.app/v1"  // Keep existing
         static let siteUrl = "https://www.audojiapp.com"  // Update if needed
     }
     
     // 2. Add shared service for React Native integration
     class SharedAudioService {
         static func getAudojis(search: String = "", completion: @escaping ([ReformatAudojiUpdate]) -> Void) {
             // Use existing fetchDataFromAPI logic
         }
         
         static func playAudio(url: String, completion: @escaping (Bool) -> Void) {
             // Use existing playAudoji logic
         }
     }
     
     // 3. Optional: Add category filtering (mood selection was commented out)
     let moods = ["All Audojis","Hello","Goodbye","Yes","No","I'm good","Thank You","Sorry","Love You","Miss You","I Don't Know","Wanna Hang?","Hook-Up","Looking Good","BRB","On My Way","Party Time","OMG","Excited","Stressed Out","Mad","Sad","Who Cares","Where Are You?","Hungover","Break-Up"]
     ```

   - **Technical Implementation:**
     - Native iOS MessagesExtension framework (already implemented)
     - Shared API service with main React Native app (minimal wrapper needed)
     - Uses existing `GET /audojis` endpoint
     - Lightweight caching for performance (refresh control already implemented)
     - Direct audio clip sharing without complex UI (already working)
     - Error handling and loading states (already implemented)

   - **Integration with React Native App:**
     ```swift
     // Create a bridge service that both apps can use
     // ios/Shared/AudojiAPIService.swift
     class AudojiAPIService {
         static let shared = AudojiAPIService()
         
         func fetchAudojis(search: String = "", page: String = "", completion: @escaping (Result<[ReformatAudojiUpdate], Error>) -> Void) {
             // Reuse existing MessagesViewController.fetchDataFromAPI logic
         }
         
         func playAudio(url: String) -> AVAudioPlayer? {
             // Reuse existing audio playback logic
         }
     }
     ```

### 4.2 Technical Features
1. **API Integration**
   - RESTful API communication with existing backend
   - JWT token management and refresh
   - Error handling and retry logic
   - Offline data caching with sync
   - Request/response interceptors

2. **Audio Management**
   - React Native Track Player for playback
   - Audio recording with automatic upload to S3
   - OpenAI transcription integration
   - Audio format conversion (M4A to MP3)
   - Streaming and progressive download

3. **Search & Discovery**
   - AI-powered vector search using OpenAI embeddings
   - Real-time search with debouncing
   - Category-based filtering

4. **Data Management**
   - JWT-based authentication state
   - User profile and preferences sync
   - Analytics data collection and sync

5. **Performance & Optimization**
   - Image optimization with React Native Fast Image
   - Audio streaming and caching
   - Lazy loading and virtualized lists
   - Memory management for audio playback

## 5. Migration Strategy

### 5.1 Phase 1: Setup & Core Screens (3 weeks)
- **Project Initialization (3 days):**
  - Create React Native project with TypeScript
  - Set up development environment and tooling
  - Configure ESLint, Prettier, and testing frameworks
  
- **Backend Integration Setup (4 days):**
  - Configure API client with Axios
  - Set up environment configuration for different API endpoints
  - Implement JWT authentication flow
  - Create API service layer and error handling
  - Set up secure token storage with Keychain
  
- **Audio Recording Screen Implementation (5 days):**
  - Implement React Native Audio Recorder Player
  - Create waveform visualization component
  - Build recording UI with timer and controls
  - Integrate with `/recording/upload` API
  - Add OpenAI transcription display
  - Implement save functionality with `/audoji` endpoint
  
- **Main Library Screen Implementation (6 days):**
  - Create main library layout with search and categories
  - Implement infinite scroll with FlatList
  - Integrate with `/audojis` API endpoints
  - Add category filtering functionality
  - Implement audio playback with React Native Track Player
  - Add favorites functionality with API integration
  
- **Navigation Setup (3 days):**
  - Implement React Navigation with auth/main flow
  - Set up Redux Toolkit for state management
  - Configure state persistence for offline support
  - Create basic screen structure and routing

### 5.2 Phase 2: Core Features & Audio System (3 weeks)
- **Authentication Integration (4 days):**
  - Implement login/register screens with API integration
  - Connect to `/auth/*` endpoints
  - Handle JWT token management and refresh
  - Implement password reset flow with email verification
  
- **Bottom Tab Navigation (3 days):**
  - Implement three-tab layout with custom icons
  - Set up deep linking support
  - Add badge support for notifications
  - Ensure smooth navigation between screens
  
- **Audio Player Component (5 days):**
  - Create global audio state management
  - Implement background playback with React Native Track Player
  - Add progress tracking and queue management
  - Create reusable audio controls
  - Ensure seamless playback across screens
  
- **Shared Components Library (4 days):**
  - Build AudojiCard component for audio items
  - Create SearchBar with debounced input
  - Implement CategoryTabs horizontal scroll
  - Build EmptyState and LoadingSpinner components
  - Create AudioWaveform visualization component
  
- **User Profile & Social Features (5 days):**
  - Connect profile management to `/auth/profile` endpoint
  - Create artist discovery with `/artists` endpoints
  - Implement social media integration
  - Add avatar upload functionality

### 5.3 Phase 3: Personal Features & iMessage Extension (2.5 weeks)
- **Personal Soundboard Screen (4 days):**
  - Implement empty state with onboarding flow
  - Connect to `/audojis/my` and `/favorite/:userId` endpoints
  - Add personal collection management
  - Implement same playback functionality as Library
  - Create quick access to creation flow
  
- **Settings/Profile Screen (3 days):**
  - Build user profile management interface
  - Implement account settings (password change, delete account)
  - Add app preferences (audio quality, notifications)
  - Connect social media integration
  
- **Enhanced Search & Discovery (4 days):**
  - Implement AI-powered vector search with OpenAI embeddings
  - Add search suggestions and history
  - Implement voice search with speech-to-text
  - Optimize search performance and caching
  
- **Analytics & Tracking (2 days):**
  - Implement automatic tracking for `/listen/*` and `/share/*` endpoints
  - Add user behavior analytics
  - Set up crash reporting and performance monitoring
  
- **iMessage Extension Integration (4 days):**
  - Copy existing `MessagesViewController.swift` and related files
  - Create shared `AudojiAPIService.swift` for bridge functionality
  - Test extension performance and audio playback
  - Ensure URL sharing mechanism works correctly

### 5.4 Phase 4: Testing, Optimization & Polish (2 weeks)
- **Comprehensive Testing (5 days):**
  - Unit tests for all components and API services
  - Integration tests for authentication and audio flows
  - End-to-end tests for core user journeys
  - Performance testing for audio playback and search
  
- **UI/UX Polish (4 days):**
  - Implement smooth animations and transitions
  - Optimize loading states and error handling
  - Add haptic feedback for audio interactions
  - Ensure consistent dark theme across all screens
  
- **Performance Optimization (3 days):**
  - Optimize audio streaming and caching
  - Implement image lazy loading and memory management
  - Add offline capabilities and background sync
  - Optimize bundle size and startup time
  
- **Final Testing & Deployment Prep (2 days):**
  - Final QA testing on physical devices
  - App Store submission preparation
  - Documentation and deployment guides

## 6. UI/UX Specifications & Development Steps

Based on the existing app design, the following screens should be implemented as individual development steps:

### 6.1 Step 1: Audio Recording Screen (`CreateScreen.tsx`)
**Visual Design:**
- Dark theme with modal presentation style
- Top handle indicator for swipe-to-dismiss
- Large "New Audoji" title centered
- Audio waveform visualization during recording
- Timer display (00:00 format)
- Large text input area for transcription/notes
- Two-button layout: "Start Recording" (outline) and "Save" (filled)

**Technical Implementation:**
- **Audio Recording:** React Native Audio Recorder Player
- **Waveform Visualization:** Custom component or react-native-audio-waveform
- **Real-time Timer:** useEffect with setInterval
- **Auto-transcription:** Display OpenAI transcription results in text area
- **State Management:** Recording state (idle, recording, recorded, saving)

**API Integration:**
```typescript
// Recording flow
1. Start recording -> Update UI state
2. Stop recording -> Process audio file
3. Upload to S3 -> POST /recording/upload
4. Display transcription -> Update text area
5. Save audoji -> POST /audoji
```

**Key Features:**
- Real-time waveform during recording
- Automatic transcription display
- Preview playback before saving
- Form validation before save

### 6.2 Step 2: Main Library Screen (`LibraryScreen.tsx`)
**Visual Design:**
- Dark theme with Audoji branding header
- Search bar with rounded corners
- Category filter tabs (All Audojis, BRB, BREAK-UP, etc.)
- "Tap on any Audoji to share!" instruction banner
- List view with audio items showing:
  - Play button with orange accent
  - Lyric/title text
  - Heart icon for favorites
  - Spotify-style green icon for external sharing

**Technical Implementation:**
- **Search:** Debounced search with backend AI integration
- **Category Filtering:** Horizontal scrollable tabs
- **Infinite Scroll:** FlatList with onEndReached
- **Audio Playback:** React Native Track Player
- **Favorites:** Toggle state with API sync

**API Integration:**
```typescript
// Main data fetching
GET /audojis?search={query}&category={filter}&page={page}&limit=20

// User interactions
POST /favorite/:userId/:audojiId  // Toggle favorite
POST /listen/:userId/:audojiId    // Track play
POST /share/:userId/:audojiId     // Track share
```

**Key Features:**
- Real-time search with AI backend
- Category-based filtering
- Audio preview with play/pause states
- Social sharing integration
- Favorites management

### 6.3 Step 3: Personal Soundboard Screen (`SoundboardScreen.tsx`)
**Visual Design:**
- Same header and search as Library
- Empty state with large vinyl record icon
- Instructional text: "Start building your Audoji Soundboard!"
- Call-to-action explaining Like button usage
- "CREATE YOUR OWN AUDOJI" prominent button
- Same bottom tab navigation

**Technical Implementation:**
- **Empty State Component:** Reusable for other screens
- **Onboarding Flow:** Guide users to create first audoji
- **Navigation:** Deep link to CreateScreen
- **Data Management:** Filter user's favorited audojis

**API Integration:**
```typescript
// Get user's personal soundboard
GET /audojis/my
GET /favorite/:userId  // User's favorited audojis
```

**Key Features:**
- Onboarding for new users
- Personal collection management
- Quick access to creation flow
- Same playback functionality as Library

### 6.4 Step 4: Settings/Profile Screen (`SettingsScreen.tsx`)
**Visual Design:**
- Settings gear icon in header (visible in Library screen)
- User profile management
- Account settings
- App preferences
- Social media integration

**Technical Implementation:**
- **Profile Management:** Edit user details, avatar upload
- **Account Settings:** Password change, delete account
- **Preferences:** Audio quality, notification settings
- **Social Integration:** Connect social media handles

**API Integration:**
```typescript
GET /auth/me              // Get user profile
PUT /auth/profile         // Update profile
POST /auth/avatar         // Upload avatar
PUT /auth/change-password // Change password
DELETE /auth/account      // Delete account
```

### 6.5 Step 5: Bottom Tab Navigation (`MainNavigator.tsx`)
**Visual Design:**
- Three-tab layout with custom icons
- "Audoji Library" (grid icon)
- "Create" (vinyl record icon) - center, prominent
- "My Soundboard" (heart icon)
- Orange accent color for active state

**Technical Implementation:**
- **React Navigation:** Bottom Tab Navigator
- **Custom Icons:** SVG or icon font
- **Badge Support:** Notification counts if needed
- **Deep Linking:** Support for direct navigation

### 6.6 Step 6: Audio Player Component (`AudioPlayer.tsx`)
**Visual Design:**
- Inline play/pause buttons with orange accent
- Waveform visualization for recorded content
- Progress indicators
- Spotify-style external sharing icons

**Technical Implementation:**
- **Global Audio State:** Redux/Context for playback state
- **Background Playback:** React Native Track Player
- **Progress Tracking:** Real-time progress updates
- **Queue Management:** Handle multiple audio items

**Key Features:**
- Global playback state management
- Background audio support
- Progress persistence
- Seamless transitions between screens

### 6.7 Step 7: Search & Discovery Features
**Enhanced Search Implementation:**
- **AI-Powered Search:** Vector search with OpenAI embeddings
- **Search Suggestions:** Popular terms, recent searches
- **Search History:** Local storage of user searches
- **Voice Search:** Speech-to-text integration

**Category System:**
```typescript
const categories = [
  "All Audojis", "Hello", "Goodbye", "Yes", "No", "I'm good", 
  "Thank You", "Sorry", "Love You", "Miss You", "I Don't Know",
  "Wanna Hang?", "Hook-Up", "Looking Good", "BRB", "On My Way",
  "Party Time", "OMG", "Excited", "Stressed Out", "Mad", "Sad",
  "Who Cares", "Where Are You?", "Hungover", "Break-Up"
];
```

### 6.8 Development Priority Order:
1. **Phase 1:** Audio Recording Screen (Core functionality)
2. **Phase 1:** Main Library Screen (Primary user interface)
3. **Phase 2:** Bottom Tab Navigation (App structure)
4. **Phase 2:** Audio Player Component (Playback system)
5. **Phase 3:** Personal Soundboard Screen (User engagement)
6. **Phase 3:** Settings/Profile Screen (Account management)
7. **Phase 4:** Enhanced Search & Discovery (Advanced features)

### 6.9 Shared Components:
- **AudojiCard:** Reusable audio item component
- **SearchBar:** Consistent search interface
- **CategoryTabs:** Horizontal filter tabs
- **EmptyState:** Reusable empty state component
- **LoadingSpinner:** Consistent loading indicators
- **AudioWaveform:** Waveform visualization component