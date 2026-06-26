import React from "react";
import { View } from "react-native";
import Svg, { Circle, Path, G } from "react-native-svg";

const PostIcon = () => {
  const size = 55;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;

  return (
    <View style={{ marginBottom: 45 }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">

        {/* White background circle */}
        <Circle
          cx="50"
          cy="50"
          r="45"
          fill="white"
        />

        {/* Blue arc */}
      <Circle
        cx="50"
        cy="50"
        r="45"
        stroke="#0481ff"
        strokeWidth="10"
        strokeDasharray="120 200"
        strokeLinecap="round"
        fill="none"
        rotation="-120"
        origin="50,50"
      />

      {/* Teal arc */}
      <Circle
        cx="50"
        cy="50"
        r="45"
        stroke="#2fb50a"
        strokeWidth="10"
        strokeDasharray="90 200"
        strokeLinecap="round"
        fill="none"
        rotation="10"
        origin="50,50"
      />

      {/* Yellow arc */}
      <Circle
        cx="50"
        cy="50"
        r="45"
        stroke="#ffc400"
        strokeWidth="10"
        strokeDasharray="110 200"
        strokeLinecap="round"
        fill="none"
        rotation="120"
        origin="50,50"
      />

      {/* Plus Icon */}
      <G>
        <Path
          d="M50 35 L50 65"
          stroke="#114C91"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <Path
          d="M35 50 L65 50"
          stroke="#114C91"
          strokeWidth="8"
          strokeLinecap="round"
        />
      </G>

    </Svg>
    </View>
  );
};

export default PostIcon;