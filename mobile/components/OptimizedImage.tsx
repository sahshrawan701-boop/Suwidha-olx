import React, { memo, useState } from 'react';
import { Image, ImageProps, View, ActivityIndicator } from 'react-native';
import { Image as ExpoImage } from 'expo-image';

interface OptimizedImageProps extends Omit<ImageProps, 'source'> {
  uri: string;
  fallback?: ImageProps['source'];
  showLoading?: boolean;
  cachePolicy?: 'memory' | 'disk' | 'memory-disk' | 'none';
}

const OptimizedImage = memo(({ 
  uri, 
  fallback, 
  showLoading = true,
  cachePolicy = 'memory-disk',
  style,
  ...props 
}: OptimizedImageProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleError = (event: any) => {
    setHasError(true);
    setIsLoading(false);
  };

  const handleLoad = (event: any) => {
    setIsLoading(false);
  };

  if (hasError && fallback) {
    return (
      <Image
        source={fallback}
        style={style}
        {...props}
      />
    );
  }

  return (
    <View style={style}>
      {isLoading && showLoading && (
        <View 
          style={[
            { 
              position: 'absolute', 
              top: 0, 
              left: 0, 
              right: 0, 
              bottom: 0,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: '#f5f5f5'
            }
          ]}
        >
          <ActivityIndicator size="small" color="#666" />
        </View>
      )}
      <ExpoImage
        source={{ uri }}
        style={style}
        contentFit="cover"
        transition={200}
        cachePolicy={cachePolicy}
        onError={handleError}
        onLoad={handleLoad}
        {...props}
      />
    </View>
  );
});

OptimizedImage.displayName = 'OptimizedImage';

export default OptimizedImage;
