import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp, FadeIn } from 'react-native-reanimated';
import { ArrowRightLeft, History, ChevronDown, X } from 'lucide-react-native';
import { colors, gradients } from '../constants/colors';
import { convert, formatNumber, allUnits, getUnitLabel, Unit } from '../utils/converter';
import { Ingredient, defaultIngredients } from '../data/ingredients';
import { useStorage } from '../hooks/useStorage';
import { Toast } from '../components/Toast';
import { EmptyState } from '../components/EmptyState';

interface Conversion {
  id: string;
  amount: number;
  from: Unit;
  to: Unit;
  ingredient: string;
  result: number;
  date: string;
}

export default function HomeScreen() {
  const [amount, setAmount] = useState('');
  const [fromUnit, setFromUnit] = useState<Unit>('cup');
  const [toUnit, setToUnit] = useState<Unit>('g');
  const [selectedIngredient, setSelectedIngredient] = useState<Ingredient>(defaultIngredients[0]);
  const [result, setResult] = useState<number | null>(null);
  const [showUnitPicker, setShowUnitPicker] = useState<'from' | 'to' | null>(null);
  const [showIngredientPicker, setShowIngredientPicker] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as const });
  
  const { data: history, setData: setHistory, loading: historyLoading, refresh } = useStorage<Conversion[]>('conversions', []);

  const handleConvert = useCallback(() => {
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid amount');
      return;
    }
    
    const converted = convert(val, fromUnit, toUnit, selectedIngredient.density);
    setResult(converted);
    
    const newConversion: Conversion = {
      id: Date.now().toString(),
      amount: val,
      from: fromUnit,
      to: toUnit,
      ingredient: selectedIngredient.name,
      result: converted,
      date: new Date().toISOString(),
    };
    
    setHistory([newConversion, ...history.slice(0, 9)]);
    setToast({ visible: true, message: 'Conversion saved!', type: 'success' });
  }, [amount, fromUnit, toUnit, selectedIngredient, history, setHistory]);

  const clearHistory = useCallback(() => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to clear all conversions?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear', 
          style: 'destructive',
          onPress: () => {
            setHistory([]);
            setToast({ visible: true, message: 'History cleared', type: 'success' });
          }
        },
      ]
    );
  }, [setHistory]);

  const swapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    setResult(null);
  };

  if (historyLoading) {
    return (
      <LinearGradient colors={gradients.background} style={styles.container}>
        <ActivityIndicator size="large" color={colors.accent} />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={gradients.background} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={historyLoading} onRefresh={refresh} />}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Cooking Converter</Text>
            <Text style={styles.subtitle}>Convert with precision</Text>
          </View>

          <Animated.View entering={FadeInUp.delay(100)} style={styles.card}>
            <Text style={styles.cardTitle}>Amount</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter amount (e.g., 2.5)"
              placeholderTextColor={colors.textMuted}
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
            />

            <View style={styles.row}>
              <View style={styles.column}>
                <Text style={styles.label}>From</Text>
                <TouchableOpacity 
                  style={styles.selector} 
                  onPress={() => setShowUnitPicker('from')}
                >
                  <Text style={styles.selectorText}>{getUnitLabel(fromUnit)}</Text>
                  <ChevronDown size={16} color={colors.textLight} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.swapButton} onPress={swapUnits}>
                <ArrowRightLeft size={20} color={colors.accent} />
              </TouchableOpacity>

              <View style={styles.column}>
                <Text style={styles.label}>To</Text>
                <TouchableOpacity 
                  style={styles.selector} 
                  onPress={() => setShowUnitPicker('to')}
                >
                  <Text style={styles.selectorText}>{getUnitLabel(toUnit)}</Text>
                  <ChevronDown size={16} color={colors.textLight} />
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.label}>Ingredient</Text>
            <TouchableOpacity 
              style={styles.ingredientSelector} 
              onPress={() => setShowIngredientPicker(true)}
            >
              <Text style={styles.ingredientText}>{selectedIngredient.name}</Text>
              <ChevronDown size={16} color={colors.textLight} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.convertButton} 
              onPress={handleConvert}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={gradients.button}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientButton}
              >
                <Text style={styles.convertButtonText}>Convert</Text>
              </LinearGradient>
            </TouchableOpacity>

            {result !== null && (
              <Animated.View entering={FadeIn} style={styles.resultContainer}>
                <Text style={styles.resultLabel}>Result</Text>
                <Text style={styles.resultValue}>
                  {formatNumber(result)} {getUnitLabel(toUnit)}
                </Text>
                <Text style={styles.resultHint}>
                  Density: {selectedIngredient.density} g/ml
                </Text>
              </Animated.View>
            )}
          </Animated.View>

          <View style={styles.historyHeader}>
            <View style={styles.historyTitleRow}>
              <History size={20} color={colors.accent} />
              <Text style={styles.historyTitle}>Recent Conversions</Text>
            </View>
            {history.length > 0 && (
              <TouchableOpacity onPress={clearHistory}>
                <Text style={styles.clearText}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>

          {history.length === 0 ? (
            <EmptyState
              title="No conversions yet"
              message="Your recent conversions will appear here"
              icon={<History size={48} color={colors.accent} opacity={0.5} />}
            />
          ) : (
            <View style={styles.historyList}>
              {history.map((item, index) => (
                <Animated.View 
                  key={item.id} 
                  entering={FadeInUp.delay(index * 50)}
                  style={styles.historyItem}
                >
                  <View style={styles.historyContent}>
                    <Text style={styles.historyAmount}>
                      {formatNumber(item.amount)} {getUnitLabel(item.from)}
                    </Text>
                    <Text style={styles.historyArrow}>→</Text>
                    <Text style={styles.historyResult}>
                      {formatNumber(item.result)} {getUnitLabel(item.to)}
                    </Text>
                  </View>
                  <Text style={styles.historyIngredient}>{item.ingredient}</Text>
                </Animated.View>
              ))}
            </View>
          )}
        </ScrollView>

        {showUnitPicker && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Unit</Text>
                <TouchableOpacity onPress={() => setShowUnitPicker(null)}>
                  <X size={24} color={colors.text} />
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.modalList}>
                {allUnits.map((unit) => (
                  <TouchableOpacity
                    key={unit}
                    style={[
                      styles.modalItem,
                      (showUnitPicker === 'from' ? fromUnit : toUnit) === unit && styles.modalItemActive
                    ]}
                    onPress={() => {
                      if (showUnitPicker === 'from') setFromUnit(unit);
                      else setToUnit(unit);
                      setShowUnitPicker(null);
                      setResult(null);
                    }}
                  >
                    <Text style={[
                      styles.modalItemText,
                      (showUnitPicker === 'from' ? fromUnit : toUnit) === unit && styles.modalItemTextActive
                    ]}>
                      {getUnitLabel(unit)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        )}

        {showIngredientPicker && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Ingredient</Text>
                <TouchableOpacity onPress={() => setShowIngredientPicker(false)}>
                  <X size={24} color={colors.text} />
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.modalList}>
                {defaultIngredients.map((ing) => (
                  <TouchableOpacity
                    key={ing.id}
                    style={[
                      styles.modalItem,
                      selectedIngredient.id === ing.id && styles.modalItemActive
                    ]}
                    onPress={() => {
                      setSelectedIngredient(ing);
                      setShowIngredientPicker(false);
                      setResult(null);
                    }}
                  >
                    <Text style={[
                      styles.modalItemText,
                      selectedIngredient.id === ing.id && styles.modalItemTextActive
                    ]}>
                      {ing.name}
                    </Text>
                    <Text style={styles.modalItemSubtext}>{ing.category}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        )}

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
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 18,
    color: colors.text,
    marginBottom: 16,
  },
  input: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 18,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 20,
    backgroundColor: colors.white,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  column: {
    flex: 1,
  },
  label: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 8,
  },
  selector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  selectorText: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.text,
  },
  swapButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  ingredientSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 14,
    marginBottom: 20,
  },
  ingredientText: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.text,
  },
  convertButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  gradientButton: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  convertButtonText: {
    fontFamily: 'Lora_700Bold',
    fontSize: 16,
    color: colors.white,
  },
  resultContainer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderRadius: 12,
    alignItems: 'center',
  },
  resultLabel: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 4,
  },
  resultValue: {
    fontFamily: 'Lora_700Bold',
    fontSize: 32,
    color: colors.accent,
  },
  resultHint: {
    fontFamily: 'Lora_400Regular',
    fontSize: 12,
    color: colors.textLight,
    marginTop: 4,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  historyTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  historyTitle: {
    fontFamily: 'Lora_700Bold',
    fontSize: 18,
    color: colors.text,
  },
  clearText: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.rose,
  },
  historyList: {
    gap: 12,
    marginBottom: 24,
  },
  historyItem: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  historyContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  historyAmount: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 14,
    color: colors.text,
    flex: 1,
  },
  historyArrow: {
    fontFamily: 'Lora_400Regular',
    fontSize: 16,
    color: colors.accent,
    marginHorizontal: 8,
  },
  historyResult: {
    fontFamily: 'Lora_700Bold',
    fontSize: 14,
    color: colors.accent,
    flex: 1,
    textAlign: 'right',
  },
  historyIngredient: {
    fontFamily: 'Lora_400Regular',
    fontSize: 12,
    color: colors.textLight,
  },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
    zIndex: 100,
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontFamily: 'Lora_700Bold',
    fontSize: 20,
    color: colors.text,
  },
  modalList: {
    maxHeight: 400,
  },
  modalItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
  },
  modalItemActive: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  modalItemText: {
    fontFamily: 'Lora_600SemiBold',
    fontSize: 16,
    color: colors.text,
  },
  modalItemTextActive: {
    color: colors.accent,
  },
  modalItemSubtext: {
    fontFamily: 'Lora_400Regular',
    fontSize: 12,
    color: colors.textLight,
    marginTop: 2,
  },
});