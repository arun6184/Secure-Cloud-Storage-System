// Firebase is no longer used as the system has been migrated to a Local/Private Cloud.
// This file exports mocks to prevent build/runtime errors for any remaining imports.

export const app = {
  storage: () => ({
    ref: () => ({
        child: () => ({})
    })
  })
};

export const auth = {
    onAuthStateChanged: () => {},
    signInWithRedirect: () => {}
};

export const firestore = {
    collection: () => ({
        doc: () => ({
            get: () => Promise.resolve({ exists: false })
        })
    })
};

export const signInWithGoogle = () => console.log("Google Auth disabled in Local Mode");
