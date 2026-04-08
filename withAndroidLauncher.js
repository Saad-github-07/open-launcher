const { withAndroidManifest } = require('@expo/config-plugins');

const withAndroidLauncher = (config) => {
  return withAndroidManifest(config, async (config) => {
    const androidManifest = config.modResults.manifest;
    const application = androidManifest.application[0];
    const activity = application.activity.find((a) => a.$['android:name'] === '.MainActivity');

    // Make sure intent-filter exists
    if (!activity['intent-filter']) {
      activity['intent-filter'] = [];
    }

    // Add HOME and DEFAULT categories to the main intent to make it a Launcher App
    const homeIntentIndex = activity['intent-filter'].findIndex((filter) => {
      return filter.category && filter.category.some(c => c.$['android:name'] === 'android.intent.category.HOME');
    });

    if (homeIntentIndex === -1) {
      activity['intent-filter'].push({
        action: [{ $: { 'android:name': 'android.intent.action.MAIN' } }],
        category: [
          { $: { 'android:name': 'android.intent.category.HOME' } },
          { $: { 'android:name': 'android.intent.category.DEFAULT' } },
        ],
      });
    }

    // Add Required Permissions for Android 11+ App Visibility
    if (!androidManifest['uses-permission']) {
         androidManifest['uses-permission'] = [];
    }
    
    const hasQueryPermission = androidManifest['uses-permission'].some(per => per.$['android:name'] === 'android.permission.QUERY_ALL_PACKAGES');
    if (!hasQueryPermission) {
        androidManifest['uses-permission'].push({
            $: { 'android:name': 'android.permission.QUERY_ALL_PACKAGES' }
        });
    }

    return config;
  });
};

module.exports = withAndroidLauncher;
