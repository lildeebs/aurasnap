import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Modal,
  Pressable,
  Animated,
  Dimensions,
  Easing,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, typography, spacing, letterSpacing } from '../theme/tokens';

export type MenuItem = { label: string; onPress: () => void };

const BACK_LEFT_INDENT = spacing.xl;
const BACK_ICON_SIZE = 26;
export const DRAWER_WIDTH = Math.min(280, Dimensions.get('window').width * 0.75);

const EASE_OUT_CUBIC = Easing.bezier(0.33, 1, 0.68, 1);
const DURATION_OPEN = 280;
const DURATION_CLOSE = 220;

type MenuDrawerProps = {
  visible: boolean;
  onClose: () => void;
  menuItems: MenuItem[];
  style?: object;
};

/** Drawer overlay + panel (slides in from right). Use inside Modal or a positioned parent. */
export function MenuDrawer({ visible, onClose, menuItems, style }: MenuDrawerProps) {
  const slideAnim = useRef(new Animated.Value(DRAWER_WIDTH)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: DURATION_OPEN,
          easing: EASE_OUT_CUBIC,
          useNativeDriver: true,
        }),
        Animated.timing(overlayOpacity, {
          toValue: 1,
          duration: DURATION_OPEN,
          easing: EASE_OUT_CUBIC,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: DRAWER_WIDTH,
          duration: DURATION_CLOSE,
          easing: EASE_OUT_CUBIC,
          useNativeDriver: true,
        }),
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: DURATION_CLOSE,
          easing: EASE_OUT_CUBIC,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, slideAnim, overlayOpacity]);

  return (
    <View
      style={[styles.drawerContainer, style]}
      pointerEvents={visible ? 'box-none' : 'none'}
    >
      <Animated.View
        style={[styles.drawerOverlay, { opacity: overlayOpacity }]}
        pointerEvents={visible ? 'auto' : 'none'}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <Animated.View
        style={[
          styles.drawerPanel,
          {
            width: DRAWER_WIDTH,
            transform: [{ translateX: slideAnim }],
          },
        ]}
      >
        <View style={styles.drawerContent}>
          {menuItems.map((item, i) => (
            <TouchableOpacity
              key={i}
              style={styles.drawerItem}
              onPress={() => {
                onClose();
                item.onPress();
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.drawerItemLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Animated.View>
    </View>
  );
}

type AppHeaderWithMenuProps = {
  onBack?: () => void;
  backLabel?: string;
  menuItems: MenuItem[];
  /** When set (e.g. on web), menu is controlled by parent; drawer is not rendered here */
  onOpenMenu?: () => void;
};

export function AppHeaderWithMenu({
  onBack,
  backLabel,
  menuItems,
  onOpenMenu,
}: AppHeaderWithMenuProps) {
  const [menuVisible, setMenuVisible] = useState(false);
  const isControlled = onOpenMenu != null;
  const openMenu = () => (isControlled ? onOpenMenu() : setMenuVisible(true));
  const closeMenu = () => !isControlled && setMenuVisible(false);

  return (
    <>
      <View style={styles.header}>
        <View style={styles.left} pointerEvents="box-none">
          {onBack ? (
            <TouchableOpacity
              style={styles.backButton}
              onPress={onBack}
              activeOpacity={0.8}
              accessibilityLabel={backLabel ?? 'Back'}
              accessibilityRole="button"
            >
              <MaterialIcons name="arrow-back-ios" size={BACK_ICON_SIZE} color={colors.text} />
            </TouchableOpacity>
          ) : null}
        </View>
        <TouchableOpacity
          style={styles.hamburgerButton}
          onPress={openMenu}
          activeOpacity={0.8}
          accessibilityLabel="Open menu"
        >
          <MaterialIcons name="menu" size={28} color={colors.text} />
        </TouchableOpacity>
      </View>

      {!isControlled && (
        <Modal
          visible={menuVisible}
          transparent
          animationType="none"
          onRequestClose={closeMenu}
        >
          <MenuDrawer visible={menuVisible} onClose={closeMenu} menuItems={menuItems} />
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    paddingLeft: 0,
    paddingRight: spacing.xl,
    minHeight: 56,
    backgroundColor: colors.background,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    paddingLeft: BACK_LEFT_INDENT,
    paddingRight: spacing.md,
    minHeight: 44,
    minWidth: 44,
  },
  hamburgerButton: {
    padding: spacing.sm,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  drawerContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  drawerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  drawerPanel: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.background,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: colors.textSubtle,
  },
  drawerContent: {
    flex: 1,
    paddingTop: spacing.xxl + 24,
    paddingHorizontal: spacing.lg,
  },
  drawerItem: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.xs,
  },
  drawerItemLabel: {
    fontFamily: typography.uiSans,
    fontSize: 17,
    color: colors.text,
    letterSpacing: letterSpacing.sansBody,
  },
});
