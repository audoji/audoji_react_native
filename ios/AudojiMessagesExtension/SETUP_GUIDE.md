# Audoji iMessage Extension Setup Guide

## Overview

React Native does **not** natively support iMessage extensions. iMessage extensions must be written in native Swift/Objective-C code. This guide explains how to add the Audoji iMessage extension to your React Native project.

## Key Concepts

1. **Native Extension**: The iMessage extension is a separate iOS app extension target that runs independently from your React Native app
2. **Shared Resources**: The extension can share data with your main app through App Groups or shared storage
3. **Separate Bundle**: The extension has its own bundle identifier (typically `com.yourapp.yourextension`)

## Files Structure

All extension files have been copied to:
```
ios/AudojiMessagesExtension/
├── MessagesViewController.swift
├── AudojiModel.swift
├── AudojiKeyboardTableCell.swift
├── PlaySoundViewController.swift
├── AudojiKeyboardTableCell.xib
├── Base.lproj/
│   └── MainInterface.storyboard
├── Assets.xcassets/
└── Info.plist
```

## Step-by-Step Xcode Setup

### 1. Open the Xcode Project

```bash
cd ios
open AudojiReactNative.xcworkspace
```

**Important**: Always open the `.xcworkspace` file, not the `.xcodeproj` file when using CocoaPods.

### 2. Add the iMessage Extension Target

1. In Xcode, select your project in the Project Navigator (top-left)
2. Click the **"+"** button at the bottom of the targets list
3. Select **"iOS"** → **"Messages Extension"**
4. Click **"Next"**
5. Configure:
   - **Product Name**: `AudojiMessagesExtension`
   - **Organization Identifier**: (should match your main app, e.g., `com.audoji`)
   - **Bundle Identifier**: Will auto-generate as `com.audoji.AudojiMessagesExtension`
   - **Language**: Swift
   - **Include UI Extension**: ✅ (checked)
6. Click **"Finish"**

### 3. Remove Auto-Generated Files

Xcode will create some default files. You can delete:
- The auto-generated `MessagesViewController.swift` (we have our own)
- The auto-generated `MainInterface.storyboard` (we have our own)
- The auto-generated `Info.plist` (we have our own)

### 4. Add Existing Files to the Extension Target

1. In Xcode, right-click on the `AudojiMessagesExtension` folder (or create it if it doesn't exist)
2. Select **"Add Files to AudojiMessagesExtension..."**
3. Navigate to `ios/AudojiMessagesExtension/`
4. Select all files:
   - `MessagesViewController.swift`
   - `AudojiModel.swift`
   - `AudojiKeyboardTableCell.swift`
   - `PlaySoundViewController.swift`
   - `AudojiKeyboardTableCell.xib`
   - `Base.lproj/MainInterface.storyboard`
   - `Assets.xcassets/`
   - `Info.plist`
5. **Important**: Make sure:
   - ✅ "Copy items if needed" is **UNCHECKED** (files are already in place)
   - ✅ "Add to targets: AudojiMessagesExtension" is **CHECKED**
   - ✅ "Create groups" is selected (not "Create folder references")
6. Click **"Add"**

### 5. Configure the Extension Target

1. Select the **AudojiMessagesExtension** target in Xcode
2. Go to **"General"** tab:
   - **Display Name**: `Audoji`
   - **Bundle Identifier**: Should be `com.audoji.AudojiMessagesExtension` (or your org identifier)
   - **Deployment Target**: Match your main app's iOS version (check `AudojiReactNative` target)

3. Go to **"Build Settings"** tab:
   - Search for "Swift Language Version"
   - Set it to match your main app (likely Swift 5)

4. Go to **"Info"** tab:
   - Verify the `Info.plist` path is correct: `AudojiMessagesExtension/Info.plist`

### 6. Configure App Groups (Optional but Recommended)

If you want to share data between the main app and extension:

1. Select the **AudojiReactNative** target
2. Go to **"Signing & Capabilities"** tab
3. Click **"+ Capability"** → Add **"App Groups"**
4. Add a group: `group.com.audoji.shared` (or your preferred identifier)
5. Repeat for **AudojiMessagesExtension** target with the same group name

### 7. Update Bundle Identifier

Make sure the extension's bundle identifier follows the pattern:
- Main App: `com.audoji.AudojiReactNative`
- Extension: `com.audoji.AudojiReactNative.MessagesExtension`

Or:
- Main App: `com.audoji.AudojiReactNative`
- Extension: `com.audoji.AudojiMessagesExtension`

### 8. Install Pods

After updating the Podfile, install pods:

```bash
cd ios
pod install
```

### 9. Update Info.plist (if needed)

The `Info.plist` should already be configured correctly. Verify it contains:

```xml
<key>NSExtension</key>
<dict>
    <key>NSExtensionMainStoryboard</key>
    <string>MainInterface</string>
    <key>NSExtensionPointIdentifier</key>
    <string>com.apple.message-payload-provider</string>
</dict>
```

### 10. Code Signing

1. Select the **AudojiMessagesExtension** target
2. Go to **"Signing & Capabilities"** tab
3. Enable **"Automatically manage signing"**
4. Select your **Team**
5. The bundle identifier should auto-generate a provisioning profile

## Testing the Extension

### 1. Build the Extension

1. Select the **AudojiMessagesExtension** scheme from the scheme dropdown
2. Select a simulator or device
3. Press **Cmd + B** to build

### 2. Run in Messages App

1. Select the **AudojiReactNative** scheme (the main app)
2. Run the app on a device or simulator
3. Open the **Messages** app
4. Start a new conversation or open an existing one
5. Tap the **App Store icon** (four squares) next to the text input
6. Your Audoji extension should appear in the list

### 3. Debug the Extension

To debug the extension:
1. Set breakpoints in `MessagesViewController.swift`
2. Select the **AudojiMessagesExtension** scheme
3. Go to **Product** → **Run** (or press **Cmd + R**)
4. Xcode will prompt you to choose an app - select **Messages**
5. The extension will launch in Messages and your breakpoints will work

## Common Issues & Solutions

### Issue: Extension doesn't appear in Messages

**Solutions:**
- Make sure both the main app and extension are installed
- Check that the extension's bundle identifier is correct
- Verify the Info.plist is properly configured
- Clean build folder: **Product** → **Clean Build Folder** (Shift + Cmd + K)

### Issue: Build errors about missing files

**Solutions:**
- Verify all files are added to the extension target
- Check file references in Xcode (they should be blue, not red)
- Make sure the storyboard and XIB files are included

### Issue: Pod installation errors

**Solutions:**
- Make sure the Podfile includes the `AudojiMessagesExtension` target
- Run `pod deintegrate && pod install` to clean and reinstall
- Check that the extension target doesn't try to use React Native pods (it shouldn't)

### Issue: CocoaPods error "Unable to find compatibility version string for object version `70`"

**Solution:**
- This occurs when Xcode uses a newer project format (version 70) than CocoaPods supports
- The project format has been temporarily downgraded to version 56 for CocoaPods compatibility
- When you open the project in Xcode, it may upgrade back to version 70 - this is fine
- If the error persists, you can manually change `objectVersion = 70;` to `objectVersion = 56;` in `project.pbxproj`

### Issue: Code signing errors

**Solutions:**
- Ensure both targets have valid signing certificates
- The extension's bundle ID must be unique and registered in your Apple Developer account
- Make sure "Automatically manage signing" is enabled for both targets

## Architecture Notes

### Data Sharing

The extension runs in a separate process from your main app. To share data:

1. **App Groups**: Use App Groups for shared UserDefaults or file storage
2. **Keychain**: Use Keychain Sharing capability for secure data
3. **API Calls**: The extension can make its own API calls (as it currently does)

### Current Implementation

The current extension:
- Fetches audojis from the API (`AppConstants.baseURL`)
- Displays them in a table view
- Allows preview playback
- Inserts a URL into the message when selected

### Future Enhancements

Consider:
- Sharing cached data with the main app via App Groups
- Using shared networking code (if you create a shared framework)
- Implementing deep linking to open specific audojis in the main app

## API Configuration

The extension uses `AppConstants` defined in `AudojiModel.swift`:

```swift
struct AppConstants {
    static let baseURL = "https://api-staging.audoji.app/v1"
    static let siteUrl = "https://audoji-frontend-staging.vercel.app/"
}
```

Update these URLs as needed for production.

## Next Steps

1. ✅ Files copied to `ios/AudojiMessagesExtension/`
2. ✅ Podfile updated with extension target
3. ⏳ Add extension target in Xcode (follow steps above)
4. ⏳ Test the extension in Messages app
5. ⏳ Update bundle identifiers and signing
6. ⏳ Configure App Groups (optional)

## Resources

- [Apple: Creating an iMessage App Extension](https://developer.apple.com/documentation/messages/creating-an-imessage-app-extension)
- [Apple: Messages Framework](https://developer.apple.com/documentation/messages)
- [React Native: Native Modules](https://reactnative.dev/docs/native-modules-intro) (for future integration)

