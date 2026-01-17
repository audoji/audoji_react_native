# Verify iMessage Extension Installation

## Quick Verification Steps

### 1. Check Extension is Built and Embedded

Run this command in Terminal to verify the extension is being built:

```bash
cd /Users/craigjames/Repos/audoji_react_native/ios
xcodebuild -workspace AudojiReactNative.xcworkspace \
  -scheme AudojiReactNative \
  -configuration Debug \
  -showBuildSettings | grep -i "AudojiMessagesExtension"
```

You should see references to the extension target.

### 2. Check Extension Bundle

After building, verify the extension exists:

```bash
# On Simulator
find ~/Library/Developer/CoreSimulator/Devices -name "AudojiMessagesExtension.appex" 2>/dev/null

# On Device (via Xcode)
# Window → Devices and Simulators → Select device → Installed Apps → Your App → "+" button
```

### 3. Verify Info.plist is Correct

The extension's Info.plist should have:
- ✅ `CFBundleDisplayName` = "Audoji"
- ✅ `NSExtensionPointIdentifier` = "com.apple.message-payload-provider"
- ✅ `NSExtensionMainStoryboard` = "MainInterface"
- ✅ `NSExtensionAttributes` with `MSMessagesExtensionPresentationStyle`

### 4. Check Code Signing

Both targets must be signed:
1. Open Xcode
2. Select **AudojiReactNative** target → **Signing & Capabilities**
3. Verify Team is selected
4. Select **AudojiMessagesExtension** target → **Signing & Capabilities**
5. Verify same Team is selected
6. Verify Bundle Identifier: `com.audojiapp.AudojiReactNative.AudojiMessagesExtension`

### 5. Critical: Build Process

**MUST BUILD MAIN APP SCHEME, NOT EXTENSION SCHEME**

1. In Xcode, select **AudojiReactNative** scheme (NOT AudojiMessagesExtension)
2. Select your device/simulator
3. **Product** → **Clean Build Folder** (Shift + Cmd + K)
4. **Product** → **Build** (Cmd + B)
5. **Product** → **Run** (Cmd + R)

The extension is automatically built and embedded when you build the main app.

### 6. Check Extension is Embedded

1. Select **AudojiReactNative** target
2. Go to **Build Phases** tab
3. Expand **"Embed Foundation Extensions"**
4. Verify `AudojiMessagesExtension.appex` is listed
5. If missing, click **"+"** and add it

### 7. Verify in Messages App

1. **Force quit Messages app** completely (swipe up in app switcher)
2. Open **Messages**
3. Start a new conversation or open existing
4. Tap the **App Store icon** (four squares) next to text input
5. Scroll through the list - "Audoji" should appear

### 8. Check Console Logs

If extension still doesn't appear:

1. In Xcode: **Window** → **Devices and Simulators**
2. Select your device
3. Click **"Open Console"**
4. Filter for: "AudojiMessagesExtension" or "Messages"
5. Look for errors about:
   - Code signing
   - Bundle identifier
   - Missing entitlements
   - Extension loading failures

### 9. Check Extension is Enabled (iOS Settings)

Some iOS versions require enabling extensions:

1. **Settings** → **Messages**
2. Look for **"Message Extensions"** or **"iMessage Apps"**
3. Find "Audoji" and ensure it's enabled

### 10. Verify Bundle Structure

The extension should be inside the main app bundle:

```bash
# After building, check the app bundle
# Path will vary, but structure should be:
AudojiReactNative.app/
  └── PlugIns/
      └── AudojiMessagesExtension.appex/
```

## Common Issues & Solutions

### Issue: Extension builds but doesn't install

**Solution**: 
- Make sure you're building the **AudojiReactNative** scheme (main app)
- The extension is automatically embedded when building the main app
- Both must be installed together

### Issue: "No such module" or build errors

**Solution**:
```bash
cd ios
pod install
# Clean build folder in Xcode
# Rebuild
```

### Issue: Code signing errors

**Solution**:
- Ensure both targets use the **same Team**
- Check Bundle Identifier follows pattern: `com.audojiapp.AudojiReactNative.AudojiMessagesExtension`
- Verify provisioning profiles are valid
- Try disabling and re-enabling "Automatically manage signing"

### Issue: Extension appears but crashes immediately

**Solution**:
- Check Console logs for specific errors
- Verify `preferredContentSize` is set (we fixed this)
- Check that all required files are in the extension target
- Verify storyboard and XIB files are properly referenced

### Issue: Extension not in Messages list after all checks

**Solution**:
1. **Delete the app completely** from device/simulator
2. **Restart device/simulator**
3. **Clean build folder** in Xcode
4. **Rebuild and install** using main app scheme
5. **Force quit Messages** and reopen
6. Check Console logs for specific errors

## Debugging Commands

### Check if extension is registered

```bash
# On device (requires device connection)
xcrun simctl spawn booted log stream --predicate 'subsystem == "com.apple.Messages"'
```

### Verify extension bundle

```bash
# After building, check extension exists
find ~/Library/Developer/Xcode/DerivedData -name "AudojiMessagesExtension.appex" -type d
```

### Check Info.plist contents

```bash
# Verify Info.plist has correct keys
plutil -p /path/to/AudojiMessagesExtension.appex/Info.plist
```

## Still Not Working?

If after all these steps the extension still doesn't appear:

1. **Create a minimal test extension** to verify your Xcode setup works
2. **Check iOS version compatibility** - ensure deployment target matches
3. **Verify Xcode version** - some older Xcode versions have extension issues
4. **Try on a real device** instead of simulator (simulators sometimes have extension issues)
5. **Check Apple Developer Forums** for known issues with your Xcode/iOS version

## Next Steps After Extension Appears

Once the extension appears in Messages:

1. Test opening the extension
2. Verify UI displays correctly
3. Test API calls (check AppConstants.baseURL is correct)
4. Test inserting messages
5. Verify audio playback works

