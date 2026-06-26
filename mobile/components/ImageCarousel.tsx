import React, { useState, useCallback, useRef, memo } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { Image } from 'expo-image';
import Colors from '@/constants/colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface ImageCarouselProps {
  images: string[];
  height?: number;
}

function ImageCarouselComponent({ images, height = 300 }: ImageCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = event.nativeEvent.contentOffset.x;
    const index = Math.round(x / SCREEN_WIDTH);
    setActiveIndex(index);
  }, []);

  return (
    <View style={[styles.container, { height }]}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        bounces={false}
      >
        {images.map((uri, index) => (
          <Image
            key={index}
            source={{ uri }}
            style={[styles.image, { height }]}
            contentFit="cover"
            transition={200}
            placeholder={Colors.skeleton}
            cachePolicy="memory-disk"
            recyclingKey={uri}
            priority={index === activeIndex ? "high" : "normal"}
          />
        ))}
      </ScrollView>
      {images.length > 1 && (
        <View style={styles.pagination}>
          {images.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === activeIndex ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
      )}
      {images.length > 1 && (
        <View style={styles.counter}>
          <View style={styles.counterBg}>
            <Text style={styles.counterText}>{activeIndex + 1}/{images.length}</Text>
          </View>
        </View>
      )}
    </View>
  );
}

export const ImageCarousel = memo(ImageCarouselComponent);

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    backgroundColor: Colors.skeleton,
  },
  image: {
    width: SCREEN_WIDTH,
  },
  pagination: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    backgroundColor: Colors.white,
    width: 20,
  },
  dotInactive: {
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  counter: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  counterBg: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  counterText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.white,
  },
});
