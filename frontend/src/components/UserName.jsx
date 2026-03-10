import React, { useState, useEffect } from 'react';
import { getUserProfile } from '../utils/api';
import { formatAddress } from '../utils/web3';

const UserName = ({ address, className = '' }) => {
  const [name, setName] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (address) {
      loadUserName();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address]);

  const loadUserName = async () => {
    try {
      setLoading(true);
      const profile = await getUserProfile(address);
      setName(profile?.name || null);
    } catch (error) {
      console.error('Error loading user name:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <span className={className}>{formatAddress(address)}</span>;
  }

  return (
    <span className={className}>
      {name || formatAddress(address)}
    </span>
  );
};

export default UserName;
