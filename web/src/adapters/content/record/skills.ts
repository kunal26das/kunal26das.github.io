import type { SkillRecord } from '../schema/SkillRecord.ts';

// Areas of skill and what each covers, in the order the homepage's About section lists them.
export const skills: readonly SkillRecord[] = [
    { area: 'Languages', detail: 'Kotlin, Swift and TypeScript in production; Java and Objective-C to maintain and migrate off' },
    { area: 'Android', detail: 'Jetpack Compose, Coroutines and Flow, Hilt, Room, WorkManager, Baseline Profiles' },
    { area: 'iOS', detail: 'UIKit, SwiftUI, Combine, Swift concurrency, Swift Package Manager, CocoaPods' },
    { area: 'Cross-platform', detail: 'Kotlin and Compose Multiplatform; React Native native modules, Hermes, Fabric and TurboModules; Expo' },
    { area: 'Build and release', detail: 'Gradle convention plugins, version catalogues, Fastlane, GitHub Actions, TeamCity, over-the-air delivery' },
    { area: 'Observability', detail: 'Sentry, Crashlytics, Firebase Performance, New Relic, Perfetto, Instruments' },
];
