import React from 'react';
import { ProoflyLoadingScreen } from './ProoflyLoading';

export const AvanzaLoadingScreen: React.FC<{ message?: string }> = ({
  message = 'Loading your streaks...',
}) => {
  return <ProoflyLoadingScreen message={message} />;
};
