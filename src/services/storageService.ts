// Storage Service — Audio evidence upload, secure cloud storage
import { ref, uploadBytes, getDownloadURL, deleteObject, getMetadata } from 'firebase/storage';
import { doc, setDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { storage, db } from '../config/firebase';
import { AudioEvidence, ApiResponse } from '../types';
import { generateId } from '../utils/helpers';

// ─── Upload Audio Recording ───────────────────────────────────────────────────

export async function uploadAudioEvidence(
  incidentId: string,
  userId: string,
  audioUri: string,
  duration: number
): Promise<ApiResponse<AudioEvidence>> {
  try {
    const evidenceId = generateId();
    const fileName = `evidence/${incidentId}/${evidenceId}_${Date.now()}.m4a`;
    const storageRef = ref(storage, fileName);

    // Fetch audio file from local URI
    const response = await fetch(audioUri);
    const blob = await response.blob();

    // Upload to Firebase Storage
    const snapshot = await uploadBytes(storageRef, blob, {
      contentType: 'audio/m4a',
      customMetadata: {
        incidentId,
        userId,
        recordedAt: new Date().toISOString(),
      },
    });

    // Get download URL
    const downloadUrl = await getDownloadURL(storageRef);

    // Create evidence record
    const evidence: AudioEvidence = {
      id: evidenceId,
      incidentId,
      userId,
      recordingUrl: downloadUrl,
      duration,
      startedAt: new Date().toISOString(),
      fileSize: snapshot.metadata.size,
      isSecure: true,
      accessPermissions: [userId], // Only the user by default
    };

    // Save to Firestore
    await setDoc(doc(db, 'evidence', evidenceId), evidence);

    return { success: true, data: evidence };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Get Evidence for Incident ────────────────────────────────────────────────

export async function getIncidentEvidence(
  incidentId: string
): Promise<ApiResponse<AudioEvidence[]>> {
  try {
    const q = query(
      collection(db, 'evidence'),
      where('incidentId', '==', incidentId)
    );
    const snapshot = await getDocs(q);
    const evidence = snapshot.docs.map((d) => d.data() as AudioEvidence);
    return { success: true, data: evidence };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Get Evidence for User ────────────────────────────────────────────────────

export async function getUserEvidence(
  userId: string
): Promise<ApiResponse<AudioEvidence[]>> {
  try {
    const q = query(
      collection(db, 'evidence'),
      where('userId', '==', userId)
    );
    const snapshot = await getDocs(q);
    const evidence = snapshot.docs.map((d) => d.data() as AudioEvidence);
    return { success: true, data: evidence };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Grant Evidence Access ────────────────────────────────────────────────────

export async function grantEvidenceAccess(
  evidenceId: string,
  grantUserId: string
): Promise<ApiResponse<void>> {
  try {
    const evidenceDoc = await getDocs(
      query(collection(db, 'evidence'), where('__name__', '==', evidenceId))
    );

    if (evidenceDoc.empty) {
      return { success: false, error: 'Evidence not found' };
    }

    const evidenceData = evidenceDoc.docs[0].data() as AudioEvidence;
    const updatedPermissions = [
      ...new Set([...evidenceData.accessPermissions, grantUserId]),
    ];

    await updateDoc(doc(db, 'evidence', evidenceId), {
      accessPermissions: updatedPermissions,
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Delete Evidence ──────────────────────────────────────────────────────────

export async function deleteEvidence(
  evidenceId: string
): Promise<ApiResponse<void>> {
  try {
    // Get evidence record to find storage path
    const q = query(
      collection(db, 'evidence'),
      where('__name__', '==', evidenceId)
    );
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      const evidence = snapshot.docs[0].data() as AudioEvidence;

      // Delete from Firebase Storage
      try {
        const storageRef = ref(storage, evidence.recordingUrl);
        await deleteObject(storageRef);
      } catch {
        // Storage file may already be deleted
      }

      // Delete Firestore record
      await deleteObject(doc(db, 'evidence', evidenceId));
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Get File Size ────────────────────────────────────────────────────────────

export async function getEvidenceFileSize(
  evidenceId: string
): Promise<ApiResponse<number>> {
  try {
    const q = query(
      collection(db, 'evidence'),
      where('__name__', '==', evidenceId)
    );
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      const evidence = snapshot.docs[0].data() as AudioEvidence;
      return { success: true, data: evidence.fileSize };
    }

    return { success: false, error: 'Evidence not found' };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Format File Size ─────────────────────────────────────────────────────────

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
