import { Global, Module } from '@nestjs/common';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

export const FIRESTORE = Symbol('Firestore');

@Global()
@Module({
  providers: [
    {
      provide: FIRESTORE,
      useFactory: () => {
        const app =
          getApps()[0] ??
          initializeApp({
            projectId:
              process.env.GOOGLE_CLOUD_PROJECT ?? 'demo-challenge-geeks-castle',
          });
        return getFirestore(app);
      },
    },
  ],
  exports: [FIRESTORE],
})
export class FirebaseModule {}
