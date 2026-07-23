import { Text } from "@/components/ui/text";
import * as React from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";

type BsWheelSheetChromeProps = {
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
  bottomInset: number;
  children: React.ReactNode;
};

/** iOS-style bottom sheet chrome for BS wheel pickers. */
export function BsWheelSheetChrome({
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  bottomInset,
  children,
}: BsWheelSheetChromeProps) {
  return (
    <View
      className="overflow-hidden rounded-t-[20px] bg-background"
      style={{ paddingBottom: Math.max(bottomInset, 8) }}
    >
      <View className="flex-row items-center justify-between border-b border-border/30 px-1 pb-1.5 pt-2">
        <Pressable
          accessibilityRole="button"
          className="min-h-11 items-center justify-center px-4"
          onPress={onCancel}
        >
          <Text className="text-[17px] text-foreground">{cancelLabel}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          className="min-h-11 items-center justify-center px-4"
          onPress={onConfirm}
        >
          <Text className="text-[17px] font-semibold text-foreground">
            {confirmLabel}
          </Text>
        </Pressable>
      </View>

      <View className="w-full py-2">{children}</View>
    </View>
  );
}

type BsWheelPickerModalProps = {
  visible: boolean;
  onRequestClose: () => void;
  bottomInset: number;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
  children: React.ReactNode;
};

/**
 * Bottom-sheet modal for iOS wheel pickers.
 * Backdrop is a sibling Pressable (not a TouchableWithoutFeedback wrapper) so
 * FlatList/ScrollView wheels keep reliable scroll gestures after reopen.
 * Wheel content unmounts while hidden to drop stale scroll/momentum state.
 */
export function BsWheelPickerModal({
  visible,
  onRequestClose,
  bottomInset,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  children,
}: BsWheelPickerModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onRequestClose}
    >
      {visible ? (
        <View style={styles.container} pointerEvents="box-none">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={cancelLabel}
            onPress={onCancel}
            style={styles.backdrop}
          />
          <View style={styles.sheetHost} pointerEvents="box-none">
            <View pointerEvents="auto">
              <BsWheelSheetChrome
                cancelLabel={cancelLabel}
                confirmLabel={confirmLabel}
                bottomInset={bottomInset}
                onCancel={onCancel}
                onConfirm={onConfirm}
              >
                {children}
              </BsWheelSheetChrome>
            </View>
          </View>
        </View>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    zIndex: 0,
  },
  sheetHost: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
});
