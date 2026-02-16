import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export function useStorage<T>(key: string, initialValue: T) {
  const [data, setData] = useState<T>(initialValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const json = await AsyncStorage.getItem(key);
      if (json !== null) {
        setData(JSON.parse(json));
      }
    } catch (e) {
      setError('Failed to load data');
      console.error('Storage load error:', e);
    } finally {
      setLoading(false);
    }
  }, [key]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveData = useCallback(async (newData: T) => {
    try {
      setError(null);
      await AsyncStorage.setItem(key, JSON.stringify(newData));
      setData(newData);
      return true;
    } catch (e) {
      setError('Failed to save data');
      console.error('Storage save error:', e);
      return false;
    }
  }, [key]);

  const updateData = useCallback(async (updater: (prev: T) => T) => {
    const newData = updater(data);
    return saveData(newData);
  }, [data, saveData]);

  return { data, setData: saveData, updateData, loading, error, refresh: loadData };
}

export function useAsyncStorage() {
  const getItem = async (key: string): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(key);
    } catch (e) {
      console.error(e);
      return null;
    }
  };

  const setItem = async (key: string, value: string): Promise<boolean> => {
    try {
      await AsyncStorage.setItem(key, value);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const removeItem = async (key: string): Promise<boolean> => {
    try {
      await AsyncStorage.removeItem(key);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  return { getItem, setItem, removeItem };
}