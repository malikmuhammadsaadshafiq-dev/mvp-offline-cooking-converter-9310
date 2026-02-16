import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Search, Plus, Trash2, Database, ChevronRight } from 'lucide-react-native';
import { colors, gradients } from '../constants/colors';
import { Ingredient, defaultIngredients, categories } from '../data/ingredients';
import { useStorage } from '../hooks/useStorage';
import { Toast } from '../components/Toast';
import { EmptyState } from '../components/EmptyState';
import { useNavigation } from '@react-navigation/native';

export default function IngredientsScreen() {
  const navigation = useNavigation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as const });
  
  const { data: customIngredients, setData: setCustomIngredients, loading, refresh } = 
    useStorage<Ingredient[]>('customIngredients', []);

  const allIngredients = useMemo(() => {
    return [...defaultIngredients, ...customIngredients];
  }, [customIngredients]);

  const filteredIngredients = useMemo(() => {
    return allIngredients.filter(ing => {
      const matchesSearch = ing.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || ing.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [allIngredients, searchQuery, selectedCategory]);

  const deleteIngredient = useCallback((id: string) => {
    Alert.alert(
      'Delete Ingredient',
      'Are you sure you want to delete this custom ingredient?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            setCustomIngredients(customIngredients.filter(i => i.id !== id));
            setToast({ visible: true, message: 'Ingredient deleted', type: 'success' });
          }
        },
      ]
    );
  }, [customIngredients, setCustomIngredients]);

  const isCustom = (id: string) => customIngredients.some(i => i.id === id);

  const renderItem = ({ item, index }: { item: Ingredient; index: number }) => (
    <Animated.View entering={FadeInUp.delay(index * 30)}>
      <View style={styles.ingredientCard}>
        <View style={styles.ingredientInfo}>
          <Text style={styles.ingredientName}>{item.name}</Text>
          <Text style={styles.ingredientCategory}>{item.category}</Text>
          <Text style={styles.ingredientDensity}>Density: {item.density} g/ml</Text>
        </View>
        {isCustom(item.id) && (
          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={() => deleteIngredient(item.id)}
          >
            <Trash2 size={20} color={colors.rose} />
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  );

  if (loading) {
    return (
      <LinearGradient colors={gradients.background} style={styles.container}>
        <ActivityIndicator size="large" color={colors.accent} />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={gradients.background} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.title}>Ingredients</Text>
          <Text style={styles.subtitle}>{allIngredients.length}+ densities available</Text>
        </View>

        <View style={styles.searchContainer}>
          <Search size={20} color={colors.textLight} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search ingredients..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          keyExtractor={(item) => item}
          style={styles.categoryList}
          contentContainerStyle={styles.categoryContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.categoryChip,
                selectedCategory === item && styles.categoryChipActive
              ]}
              onPress={() => setSelectedCategory(item)}
            >
              <Text style={[
                styles.categoryText,
                selectedCategory === item && styles.categoryTextActive
              ]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />

        <FlatList
          data={filteredIngredients}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={colors.accent} />
          }
          ListEmptyComponent={
            <EmptyState
              title="No ingredients found"
              message="Try adjusting your search or add a custom ingredient"
              buttonText="Add Custom"
              onPress={() => navigation.navigate('AddIngredient' as never)}
              icon={<Database size={48} color={colors.accent} opacity={0.5} />}
            />
          }
        />

        <TouchableOpacity 
          style={styles.fab}
          onPress={() => navigation.navigate('AddIngredient' as never)}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={gradients.button}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.fabGradient}
          >
            <Plus size={24} color={colors.white} />
          </LinearGradient>
        </TouchableOpacity>

        <Toast
          visible={toast.visible}
          message={toast.message}
          type={toast.type}
          onHide={() => setToast({ ...toast, visible: false })}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    paddingTop: 20,
    paddingBottom: 16,
  },
  title: {
    fontFamily: 'Lora_700Bold',
    fontSize: 28,
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: 'Lora_400Regular',
    fontSize: 14,
    color: colors.textLight,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Lora_400Regular',
    fontSize: 16,
    color: colors.text,
    paddingVertical: 12,
  },
  categoryList: {
    maxHeight: 50,
    marginBottom: 16,
  },
  categoryContent: {
    gap: 8,
    paddingRight: 16,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  categoryChipActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  categoryText: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.text,
  },
  categoryTextActive: {
    color: colors.white,
  },
  listContent: {
    paddingBottom: 100,
    gap: 12,
  },
  ingredientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  ingredientInfo: {
    flex: 1,
  },
  ingredientName: {
    fontFamily: 'Lora_700Bold',
    fontSize: 16,
    color: colors.text,
    marginBottom: 4,
  },
  ingredientCategory: {
    fontFamily: 'Lora_400Regular',
    fontSize: 12,
    color: colors.accent,
    marginBottom: 2,
  },
  ingredientDensity: {
    fontFamily: 'Lora_400Regular',
    fontSize: 12,
    color: colors.textLight,
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(244, 63, 94, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
});