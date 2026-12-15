import type { PlatformStackRecord } from '../schema/PlatformStackRecord.ts';

// The Licious app drawn as an architecture stack: product features on top, the layers Kunal built
// or runs beneath them (top down), and the three runtimes at the base. Every figure comes from
// projects/resume/src/resume.html; each layer's id is the experience group that states it, and its
// work says whether Kunal built the layer or runs it.
export const platformStack: PlatformStackRecord = {
    features: ['Home', 'Product pages', 'Cart', 'Checkout', 'Login'],
    layers: [
        { id: 'licious-release', name: 'Release train', proof: 'Every Android release and hotfix, 8.37.0 to 8.82.0', work: 'ran' },
        { id: 'licious-monitoring', name: 'Monitoring', proof: 'One interface, implemented in Kotlin, Swift and TypeScript', work: 'built' },
        { id: 'licious-react-native', name: 'React Native hosting', proof: '21 screens opened from native Android and iOS', work: 'built' },
        { id: 'licious-build', name: 'Build', proof: 'Every Gradle script, and 13 of the app’s 14 modules', work: 'built' },
    ],
    runtimes: ['Android', 'iOS', 'React Native'],
};
