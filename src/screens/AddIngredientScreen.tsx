import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { X, Save, AlertCircle } from 'lucide-react-native';
import { colors, gradients } from '../constants/colors';
import { categories } from '../data/ingredients';
import { useStorage } from '../hooks/useStorage';
import { Ingredient } from '../data/ingredients';
import { useNavigation } from '@react-navigation/native';

export default function AddIngredientScreen() {
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [density, setDensity] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Other');
  const [errors, setErrors] = useState<{ name?: string; density?: string }>({});
  const [loading, setLoading] = useState(false);

  const { data: customIngredients, setData: setCustomIngredients } = 
    useStorage<Ingredient[]>('customIngredients', []);

  const validate = () => {
    const newErrors: { name?: string; density?: string } = {};
    
    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    const densityNum = parseFloat(density);
    if (isNaN(densityNum) || densityNum <= 0) {
      newErrors.density = 'Enter a valid density (> 0)';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    
    setLoading(true);
    
    const newIngredient: Ingredient = {
      id: Date.now().toString(),
      name: name.trim(),
      density: parseFloat(density),
      category: selectedCategory,
    };
    
    await setCustomIngredients([...customIngredients, newIngredient]);
    setLoading(false);
    Alert.alert(
      'Success',
      'Ingredient added successfully!',
      [{ text: 'OK', onPress: () => navigation.goBack() }]
    );
  };

  return (
    <LinearGradient colors={gradients.background} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
              <X size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.title}>Add Ingredient</Text>
            <View style={styles.placeholder} />
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
              <Text style={styles.label}>Ingredient Name *</Text>
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                placeholder="e.g., Spelt Flour"
                placeholderTextColor={colors.textMuted}
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (errors.name) setErrors({ ...errors, name: undefined });
                }}
              />
              {errors.name && (
                <View style={styles.errorRow}>
                  <AlertCircle size={14} color={colors.error} />
                  <Text style={styles.errorText}>{errors.name}</Text>
                </View>
              )}

              <Text style={styles.label}>Density (g/ml) *</Text>
              <TextInput
                style={[styles.input, errors.density && styles.inputError]}
                placeholder="e.g., 0.59"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                value={density}
                onChangeText={(text) => {
                  setDensity(text);
                  if (errors.density) setErrors({ ...errors, density: undefined });
                }}
              />
              {errors.density && (
                <View style={styles.errorRow}>
                  <AlertCircle size={14} color={colors.error} />
                  <Text style={styles.errorText}>{errors.density}</Text>
                </View>
              )}
              <Text style={styles.hint}>
                Density is the weight in grams per milliliter. Water is 1.0 g/ml.
              </Text>

              <Text style={styles.label}>Category</Text>
              <View style={styles.categoriesGrid}>
                {categories.filter(c => c !== 'All').map((category) => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.categoryChip,
                      selectedCategory === category && styles.categoryChipActive
                    ]}
                    onPress={() => setSelectedCategory(category)}
                  >
                    <Text style={[
                      styles.categoryText,
                      selectedCategory === category && styles.categoryTextActive
                    ]}>
                      {category}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity 
              style={styles.saveButton}
              onPress={handleSave}
              disabled={loading}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={gradients.button}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientButton}
              >
                <Save size={20} color={colors.white} />
                <Text style={styles.saveButtonText}>
                  {loading ? 'Saving...' : 'Save Ingredient'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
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
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  title: {
    fontFamily: 'Lora_700Bold',
    fontSize: 20,
    color: colors.text,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  label: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.text,
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    fontFamily: 'Lora_400Regular',
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.white,
  },
  inputError: {
    borderColor: colors.error,
    borderWidth: 2,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  errorText: {
    fontFamily: 'Lora_400Regular',
    fontSize: 12,
    color: colors.error,
  },
  hint: {
    fontFamily: 'Lora_400Regular',
    fontSize: 12,
    color: colors.textLight,
    marginTop: 8,
    fontStyle: 'italic',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.white,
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
  saveButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 32,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  gradientButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  saveButtonText: {
    fontFamily: 'Lora_700Bold',
    fontSize: 16,
    color: colors.white,
  },
});