import { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import {
  fetchUserWishlist,
  addToWishlist,
  removeFromWishlist
} from '../services/userFeaturesService';

export function useWishlist() {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadWishlist = useCallback(async () => {
    if (!user) {
      setWishlist([]);
      return;
    }
    setLoading(true);
    try {
      const items = await fetchUserWishlist(user.uid);
      setWishlist(items);
    } catch (err) {
      console.error('Wishlist load error:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const isWishlisted = (resortId) => wishlist.some((w) => w.resortId === resortId);

  const toggleWishlist = async (resort) => {
    if (!user) {
      toast.info('Please sign in to save resorts to your wishlist.');
      return false;
    }
    try {
      if (isWishlisted(resort.id)) {
        await removeFromWishlist(user.uid, resort.id);
        setWishlist((prev) => prev.filter((w) => w.resortId !== resort.id));
        toast.info(`${resort.name} removed from wishlist.`);
      } else {
        await addToWishlist(user.uid, resort);
        await loadWishlist();
        toast.success(`${resort.name} added to your wishlist!`);
      }
      return true;
    } catch (err) {
      toast.error(err.message || 'Could not update wishlist.');
      return false;
    }
  };

  return { wishlist, loading, isWishlisted, toggleWishlist, refreshWishlist: loadWishlist };
}
