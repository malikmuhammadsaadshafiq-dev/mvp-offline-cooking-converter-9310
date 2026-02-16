import React, { useState, useCallback } from 'react';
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
import Animated, { FadeInUp, FadeIn } from 'react-native-reanimated';
import { Plus, Trash2, ChefHat, Calculator } from 'lucide-react-native';
import { colors, gradients } from '../constants/colors';
import { convert, formatNumber, Unit } from '../utils/converter';
import { defaultIngredients } from '../data/ingredients';
import { Toast } from '../components/Toast';
import { EmptyState } from '../components/EmptyState';

interface RecipeIngredient {
  id: string;
  name: string;
  amount: string;
  unit: Unit;
  ingredientId: string;
}

interface ScaledResult {
  id: string;
  name: string;
  originalAmount: number;
  originalUnit: Unit;
  scaledAmount: number;
  scaledUnit: Unit;
}

export default function RecipeScalerScreen() {
  const [originalServings, setOriginalServings] = useState('');
  const [targetServings, setTargetServings] = useState('');
  const [ingredients, setIngredients] = useState<RecipeIngredient[]>([
    { id: '1', name: 'All-Purpose Flour', amount: '2', unit: 'cup', ingredientId: '1' },
    { id: '2', name: 'Sugar', amount: '1', unit: 'cup', ingredientId: '10' },
    { id: '3', name: 'Butter', amount: '0.5', unit: 'cup', ingredientId: '17' },
    { id: '4', name: 'Eggs', amount: '2', unit: 'g', ingredientId: '0' },
  ]);
  const [results, setResults] = useState<ScaledResult[] | null>(null);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as const });

  const addIngredient = useCallback(() => {
    const newIngredient: RecipeIngredient = {
      id: Date.now().toString(),
      name: '',
      amount: '',
      unit: 'cup',
      ingredientId: '',
    };
    setIngredients([...ingredients, newIngredient]);
  }, [ingredients]);

  const removeIngredient = useCallback((id: string) => {
    setIngredients(ingredients.filter(i => i.id !== id));
  }, [ingredients]);

  const updateIngredient = useCallback((id: string, updates: Partial<RecipeIngredient>) => {
    setIngredients(ingredients.map(i => 
      i.id === id ? { ...i, ...updates } : i
    ));
  }, [ingredients]);

  const calculateScale = useCallback(() => {
    const original = parseFloat(originalServings);
    const target = parseFloat(targetServings);
    
    if (isNaN(original) || isNaN(target) || original <= 0 || target <= 0) {
      Alert.alert('Invalid Input', 'Please enter valid serving sizes');
      return;
    }
    
    const ratio = target / original;
    const newResults: ScaledResult[] = [];
    
    ingredients.forEach(ing => {
      const amount = parseFloat(ing.amount);
      if (isNaN(amount)) return;
      
      const ingredientData = defaultIngredients.find(i => i.id === ing.ingredientId);
      const density = ingredientData?.density || 1;
      
      const scaledAmount = amount * ratio;
      
      newResults.push({
        id: ing.id,
        name: ing.name || 'Unknown Ingredient',
        originalAmount: amount,
        originalUnit: ing.unit,
        scaledAmount,
        scaledUnit: ing.unit,
      });
    });
    
    setResults(newResults);
    setToast({ visible: true, message: 'Recipe scaled successfully!', type: 'success' });
  }, [originalServings, targetServings, ingredients]);

  const clearAll = useCallback(() => {
    Alert.alert(
      'Clear Recipe',
      'Remove all ingredients?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear', 
          style: 'destructive',
          onPress: () => {
            setIngredients([]);
            setResults(null);
          }
        },
      ]
    );
  }, []);

  return (
    <LinearGradient colors={gradients.background} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
              <Text style={styles.title}>Recipe Scaler</Text>
              <Text style={styles.subtitle}>Adjust portions easily</Text>
            </View>

            <Animated.View entering={FadeInUp.delay(100)} style={styles.card}>
              <Text style={styles.cardTitle}>Serving Sizes</Text>
              <View style={styles.servingsRow}>
                <View style={styles.servingInput}>
                  <Text style={styles.label}>Original</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="4"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="number-pad"
                    value={originalServings}
                    onChangeText={setOriginalServings}
                  />
                </View>
                <View style={styles.servingArrow}>
                  <Text style={styles.arrowText}>→</Text>
                </View>
                <View style={styles.servingInput}>
                  <Text style={styles.label}>Target</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="6"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="number-pad"
                    value={targetServings}
                    onChangeText={setTargetServings}
                  />
                </View>
              </View>
            </Animated.View>

            <View style={styles.ingredientsHeader}>
              <Text style={styles.sectionTitle}>Ingredients</Text>
              {ingredients.length > 0 && (
                <TouchableOpacity onPress={clearAll}>
                  <Text style={styles.clearText}>Clear All</Text>
                </TouchableOpacity>
              )}
            </View>

            {ingredients.length === 0 ? (
              <EmptyState
                title="No ingredients"
                message="Add ingredients to scale your recipe"
                buttonText="Add Ingredient"
                onPress={addIngredient}
                icon={<ChefHat size={48} color={colors.accent} opacity={0.5} />}
              />
            ) : (
              <View style={styles.ingredientsList}>
                {ingredients.map((ing, index) => (
                  <Animated.View 
                    key={ing.id} 
                    entering={FadeInUp.delay(index * 50)}
                    style={styles.ingredientRow}
                  >
                    <View style={styles.ingredientInputs}>
                      <TextInput
                        style={styles.nameInput}
                        placeholder="Ingredient name"
                        placeholderTextColor={colors.textMuted}
                        value={ing.name}
                        onChangeText={(text) => updateIngredient(ing.id, { name: text })}
                      />
                      <View style={styles.amountRow}>
                        <TextInput
                          style={styles.amountInput}
                          placeholder="Amount"
                          placeholderTextColor={colors.textMuted}
                          keyboardType="decimal-pad"
                          value={ing.amount}
                          onChangeText={(text) => updateIngredient(ing.id, { amount: text })}
                        />
                        <TextInput
                          style={styles.unitInput}
                          placeholder="Unit"
                          placeholderTextColor={colors.textMuted}
                          value={ing.unit}
                          onChangeText={(text) => updateIngredient(ing.id, { unit: text as Unit })}
                        />
                      </View>
                    </View>
                    <TouchableOpacity 
                      style={styles.deleteButton}
                      onPress={() => removeIngredient(ing.id)}
                    >
                      <Trash2 size={20} color={colors.rose} />
                    </TouchableOpacity>
                  </Animated.View>
                ))}
              </View>
            )}

            {ingredients.length > 0 && (
              <TouchableOpacity 
                style={styles.addButton}
                onPress={addIngredient}
              >
                <Plus size={20} color={colors.accent} />
                <Text style={styles.addButtonText}>Add Ingredient</Text>
              </TouchableOpacity>
            )}

            {ingredients.length > 0 && (
              <TouchableOpacity 
                style={styles.calculateButton}
                onPress={calculateScale}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={gradients.button}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gradientButton}
                >
                  <Calculator size={20} color={colors.white} />
                  <Text style={styles.calculateButtonText}>Scale Recipe</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}

            {results && (
              <Animated.View entering={FadeIn} style={styles.resultsCard}>
                <Text style={styles.resultsTitle}>Scaled Recipe</Text>
                <Text style={styles.resultsSubtitle}>
                  For {targetServings} servings ({((parseFloat(targetServings)/parseFloat(originalServings || '1'))*100).toFixed(0)}% of original)
                </Text>
                {results.map((result, idx) => (
                  <View key={result.id} style={styles.resultRow}>
                    <Text style={styles.resultName}>{result.name}</Text>
                    <View style={styles.resultValues}>
                      <Text style={styles.resultOriginal}>
                        {formatNumber(result.originalAmount)} {result.originalUnit}
                      </Text>
                      <Text style={styles.resultArrow}>→</Text>
                      <Text style={styles.resultScaled}>
                        {formatNumber(result.scaledAmount)} {result.scaledUnit}
                      </Text>
                    </View>
                  </View>
                ))}
              </Animated.View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>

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
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 24,
  },
  title: {
    fontFamily: 'Lora_700Bold',
    fontSize: 28,
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: 'Lora_400Regular',
    fontSize: 16,
    color: colors.textLight,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  cardTitle: {
    fontFamily: 'Lora_700Bold',
    fontSize: 18,
    color: colors.text,
    marginBottom: 16,
  },
  servingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  servingInput: {
    flex: 1,
  },
  servingArrow: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  arrowText: {
    fontFamily: 'Lora_700Bold',
    fontSize: 24,
    color: colors.accent,
  },
  label: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 8,
  },
  input: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.white,
  },
  ingredientsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: 'Lora_700Bold',
    fontSize: 18,
    color: colors.text,
  },
  clearText: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.rose,
  },
  ingredientsList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  ingredientInputs: {
    flex: 1,
    gap: 8,
  },
  nameInput: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.white,
  },
  amountRow: {
    flexDirection: 'row',
    gap: 8,
  },
  amountInput: {
    flex: 1,
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.white,
  },
  unitInput: {
    width: 80,
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.white,
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(244, 63, 94, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: colors.accent,
    borderRadius: 12,
    borderStyle: 'dashed',
    gap: 8,
  },
  addButtonText: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.accent,
  },
  calculateButton: {
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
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
  calculateButtonText: {
    fontFamily: 'Lora_700Bold',
    fontSize: 16,
    color: colors.white,
  },
  resultsCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  resultsTitle: {
    fontFamily: 'Lora_700Bold',
    fontSize: 20,
    color: colors.text,
    marginBottom: 4,
  },
  resultsSubtitle: {
    fontFamily: 'Lora_400Regular',
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 16,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  resultName: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.text,
    flex: 1,
  },
  resultValues: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resultOriginal: {
    fontFamily: 'Lora_400Regular',
    fontSize: 14,
    color: colors.textLight,
    textDecorationLine: 'line-through',
  },
  resultArrow: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.accent,
  },
  resultScaled: {
    fontFamily: 'Lora_700Bold',
    fontSize: 14,
    color: colors.accent,
  },
});