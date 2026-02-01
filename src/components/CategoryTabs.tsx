import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { theme } from '../config/theme';

interface CategoryTabsProps {
  categories: string[];
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
}

const CategoryTabs: React.FC<CategoryTabsProps> = ({
  categories,
  selectedCategory,
  onCategorySelect,
}) => {
  const scrollViewRef = useRef<ScrollView>(null);

  // Auto-scroll to selected category
  useEffect(() => {
    const selectedIndex = categories.indexOf(selectedCategory);
    if (selectedIndex !== -1 && scrollViewRef.current) {
      // Calculate approximate position (this is a rough estimate)
      const itemWidth = 100; // Approximate width of each tab
      const scrollPosition = Math.max(0, selectedIndex * itemWidth - 50);
      
      scrollViewRef.current.scrollTo({
        x: scrollPosition,
        animated: true,
      });
    }
  }, [selectedCategory, categories]);

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {categories.map((category) => {
          const isSelected = category === selectedCategory;
          return (
            <TouchableOpacity
              key={category}
              style={[
                styles.tab,
                isSelected && styles.selectedTab,
              ]}
              onPress={() => onCategorySelect(category)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.tabText,
                  isSelected && styles.selectedTabText,
                ]}
                numberOfLines={1}
              >
                {category}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme.colors.background.surface,
    borderWidth: 1,
    borderColor: theme.colors.background.border,
    minWidth: 80,
    alignItems: 'center',
  },
  selectedTab: {
    backgroundColor: theme.colors.primary[100],
    borderColor: theme.colors.primary[100],
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.secondary,
  },
  selectedTabText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});

export default CategoryTabs; 