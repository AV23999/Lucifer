import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, radius, fonts, fontSize } from '../../theme';

interface MessageBubbleProps {
  text: string;
  isOwn: boolean;
  time: string;
  isDeleted?: boolean;
  deliveredAt?: string;
  readAt?: string;
  expiresAt?: string;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function StatusTick({ delivered, read }: { delivered?: string; read?: string }) {
  if (read) return <Text style={styles.tickRead}>✓✓</Text>;
  if (delivered) return <Text style={styles.tickDelivered}>✓✓</Text>;
  return <Text style={styles.tickSent}>✓</Text>;
}

export function MessageBubble({ text, isOwn, time, isDeleted, deliveredAt, readAt, expiresAt }: MessageBubbleProps) {
  return (
    <View style={[styles.wrapper, isOwn ? styles.wrapperOwn : styles.wrapperOther]}>
      <View style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
        {isDeleted ? (
          <Text style={styles.deletedText}>Message deleted</Text>
        ) : (
          <Text style={styles.messageText}>{text}</Text>
        )}
        <View style={styles.meta}>
          {expiresAt && !isDeleted && (
            <Text style={styles.timerText}>⏱</Text>
          )}
          <Text style={styles.timeText}>{formatTime(time)}</Text>
          {isOwn && <StatusTick delivered={deliveredAt} read={readAt} />}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 2,
    marginHorizontal: spacing.md,
    maxWidth: '80%',
  },
  wrapperOwn: { alignSelf: 'flex-end' },
  wrapperOther: { alignSelf: 'flex-start' },
  bubble: {
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
  },
  bubbleOwn: {
    backgroundColor: colors.message.outgoing,
    borderColor: colors.message.outgoingBorder,
    borderBottomRightRadius: radius.sm,
  },
  bubbleOther: {
    backgroundColor: colors.message.incoming,
    borderColor: colors.message.incomingBorder,
    borderBottomLeftRadius: radius.sm,
  },
  messageText: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.text.primary,
    lineHeight: 22,
  },
  deletedText: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.text.muted,
    fontStyle: 'italic',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
    gap: 4,
  },
  timeText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.text.muted,
  },
  timerText: { fontSize: fontSize.xs },
  tickSent: { fontSize: 11, color: colors.text.muted },
  tickDelivered: { fontSize: 11, color: colors.status.delivered },
  tickRead: { fontSize: 11, color: colors.status.read },
});
