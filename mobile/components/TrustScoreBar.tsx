import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';

interface TrustScoreBarProps {
  score: number;
  showFactors?: boolean;
  responseRate?: number;
  accountAge?: string;
  reportsCount?: number;
  isVerified?: boolean;
  compact?: boolean;
}

function TrustScoreBarComponent({
  score,
  showFactors = false,
  responseRate,
  accountAge,
  reportsCount,
  isVerified,
  compact = false,
}: TrustScoreBarProps) {
  const getScoreColor = (s: number) => {
    if (s >= 80) return Colors.responseGreen;
    if (s >= 50) return Colors.responseYellow;
    return Colors.responseRed;
  };

  const color = getScoreColor(score);

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <Ionicons name="shield-checkmark" size={12} color={color} />
        <Text style={[styles.compactScore, { color }]}>{score}</Text>
        <View style={styles.compactBar}>
          <View style={[styles.compactFill, { width: `${score}%`, backgroundColor: color }]} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.scoreRow}>
          <Ionicons name="shield-checkmark" size={18} color={color} />
          <Text style={styles.label}>Trust Score</Text>
        </View>
        <Text style={[styles.score, { color }]}>{score}/100</Text>
      </View>
      <View style={styles.barContainer}>
        <View style={[styles.barFill, { width: `${score}%`, backgroundColor: color }]} />
      </View>
      {showFactors && (
        <View style={styles.factors}>
          {isVerified !== undefined && (
            <View style={styles.factorRow}>
              <Ionicons name="shield-checkmark" size={14} color={isVerified ? Colors.verified : Colors.inactive} />
              <Text style={styles.factorText}>
                {isVerified ? 'Verified account' : 'Not verified'}
              </Text>
            </View>
          )}
          {responseRate !== undefined && (
            <View style={styles.factorRow}>
              <Ionicons name="chatbubble" size={14} color={getScoreColor(responseRate)} />
              <Text style={styles.factorText}>Response rate: {responseRate}%</Text>
            </View>
          )}
          {accountAge && (
            <View style={styles.factorRow}>
              <Ionicons name="time" size={14} color={Colors.textSecondary} />
              <Text style={styles.factorText}>Member for {accountAge}</Text>
            </View>
          )}
          {reportsCount !== undefined && (
            <View style={styles.factorRow}>
              <Ionicons name="warning" size={14} color={reportsCount > 0 ? Colors.warning : Colors.active} />
              <Text style={styles.factorText}>
                {reportsCount === 0 ? 'No reports' : `${reportsCount} report(s)`}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

export const TrustScoreBar = React.memo(TrustScoreBarComponent);

const styles = StyleSheet.create({
  container: {
    padding: 14,
    backgroundColor: Colors.card,
    borderRadius: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  score: {
    fontSize: 16,
    fontWeight: '800' as const,
  },
  barContainer: {
    height: 6,
    backgroundColor: Colors.borderLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  factors: {
    marginTop: 14,
    gap: 10,
  },
  factorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  factorText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  compactScore: {
    fontSize: 12,
    fontWeight: '700' as const,
  },
  compactBar: {
    flex: 1,
    height: 3,
    backgroundColor: Colors.borderLight,
    borderRadius: 2,
    overflow: 'hidden',
    maxWidth: 50,
  },
  compactFill: {
    height: '100%',
    borderRadius: 2,
  },
});
