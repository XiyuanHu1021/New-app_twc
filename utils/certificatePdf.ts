import { Asset } from 'expo-asset';

const TRAINING_CERTIFICATE_PDF = require('../assets/certificates/training-certificate.pdf');

export async function loadCertificatePdfUri(): Promise<string> {
  const asset = Asset.fromModule(TRAINING_CERTIFICATE_PDF);
  await asset.downloadAsync();
  return asset.localUri ?? asset.uri;
}
