import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Modal,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Linking,
} from 'react-native';
import {
  fetchConversationsApi,
  fetchConversationWithUserApi,
  sendChatMessageApi,
  searchChatUsersApi,
} from '../services/api';
import { getProfileAvatar } from '../utils/avatar';
import { useAppTheme } from '../theme';

const formatMessageTime = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const formatRelativeDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now - d) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return formatMessageTime(dateStr);
  if (diffDays === 1) return 'Yesterday';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

const QUICK_STARTERS = [
  '👋 Hi there! Let’s connect.',
  '💼 Interested in your work/services.',
  '📅 Are you available for a quick discussion?',
  '💰 Could you share pricing or details?',
];

export default function MessagesScreen({
  authToken,
  currentUser,
  initialTargetUsername = null,
  onClearTargetUsername,
  onViewProfile,
  onShowToast,
  onUnreadCountChange,
}) {
  const { isLight, colors } = useAppTheme();
  const [conversations, setConversations] = useState([]);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [activeUsername, setActiveUsername] = useState(initialTargetUsername);
  const [targetProfile, setTargetProfile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingThread, setLoadingThread] = useState(false);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);

  // Inline + Modal People Search State
  const [inlineQuery, setInlineQuery] = useState('');
  const [inlinePeople, setInlinePeople] = useState([]);
  const [searchingInline, setSearchingInline] = useState(false);
  const [inlineSearchError, setInlineSearchError] = useState('');
  const [suggestedPeople, setSuggestedPeople] = useState([]);

  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [modalSearchError, setModalSearchError] = useState('');

  const flatListRef = useRef(null);
  const modalDebounceRef = useRef(null);
  const modalSearchReqIdRef = useRef(0);
  const isSendingRef = useRef(false);
  const currentUserId =
    currentUser?.user?._id ||
    currentUser?.user?.id ||
    currentUser?._id ||
    currentUser?.id;

  const loadConversations = async (silent = false) => {
    if (!authToken) return;
    if (!silent) setLoadingConvs(true);
    try {
      const res = await fetchConversationsApi(authToken);
      if (res?.success) {
        const list = res.data?.conversations || [];
        setConversations(list);
        const totalUnread = list.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
        onUnreadCountChange?.(totalUnread);
      }
    } catch (err) {
      if (!silent) console.warn('Failed to load conversations:', err.message);
    } finally {
      if (!silent) setLoadingConvs(false);
    }
  };

  const loadThread = async (username, silent = false) => {
    const cleanUsername = String(username || '').trim().replace(/^@+/, '');
    if (!authToken || !cleanUsername) return;
    if (silent && isSendingRef.current) return;
    if (!silent) setLoadingThread(true);
    try {
      const res = await fetchConversationWithUserApi(authToken, cleanUsername);
      if (silent && isSendingRef.current) return;
      if (res?.success) {
        setTargetProfile(res.data?.targetProfile || null);
        setMessages(res.data?.messages || []);
      } else if (!silent) {
        onShowToast?.(res?.message || `Unable to open chat with @${cleanUsername}`, 'error');
      }
    } catch (err) {
      if (!silent) {
        onShowToast?.('Failed to load chat thread', 'error');
      }
    } finally {
      if (!silent) setLoadingThread(false);
    }
  };

  useEffect(() => {
    if (initialTargetUsername) {
      const clean = String(initialTargetUsername).trim().replace(/^@+/, '');
      setActiveUsername(clean);
      loadThread(clean, false);
      onClearTargetUsername?.();
    }
  }, [initialTargetUsername]);

  useEffect(() => {
    loadConversations(false);
    if (authToken) {
      searchChatUsersApi(authToken, '')
        .then((res) => {
          if (res?.success) {
            setSuggestedPeople(res.data?.users || []);
          }
        })
        .catch(() => {});
    }
  }, [authToken]);

  // Live debounced search for people directly from the main Messages search bar
  useEffect(() => {
    if (!authToken) return;
    const trimmed = inlineQuery.trim();
    if (!trimmed) {
      setInlinePeople([]);
      setInlineSearchError('');
      setSearchingInline(false);
      return;
    }
    let cancelled = false;
    setSearchingInline(true);
    setInlineSearchError('');
    const timer = setTimeout(() => {
      searchChatUsersApi(authToken, trimmed)
        .then((res) => {
          if (cancelled) return;
          if (res?.success) {
            setInlinePeople(res.data?.users || []);
          } else {
            setInlinePeople([]);
            setInlineSearchError(res?.message || 'Unable to search people right now.');
          }
        })
        .catch((err) => {
          if (cancelled) return;
          setInlinePeople([]);
          setInlineSearchError(err?.message || 'Network error while searching people.');
        })
        .finally(() => {
          if (!cancelled) setSearchingInline(false);
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [inlineQuery, authToken]);

  useEffect(() => {
    if (!authToken) return;
    const interval = setInterval(() => {
      loadConversations(true);
      if (activeUsername) {
        loadThread(activeUsername, true);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [authToken, activeUsername]);

  const handleOpenConversation = (username) => {
    const clean = String(username || '').trim().replace(/^@+/, '');
    setActiveUsername(clean);
    setTargetProfile(null);
    setMessages([]);
    loadThread(clean, false);
  };

  const handleSendMessage = async (overrideText = null) => {
    const raw = typeof overrideText === 'string' ? overrideText : inputText;
    const trimmed = raw.trim();
    const cleanTarget = String(activeUsername || '').trim().replace(/^@+/, '');
    if (!trimmed || !cleanTarget || sending || !authToken) return;

    const tempId = `temp-${Date.now()}`;
    const optimisticMsg = {
      _id: tempId,
      senderId: currentUserId,
      text: trimmed,
      createdAt: new Date().toISOString(),
      read: false,
      _optimistic: true,
    };

    isSendingRef.current = true;
    setSending(true);
    setMessages((prev) => [...prev, optimisticMsg]);
    if (typeof overrideText !== 'string') {
      setInputText('');
    }
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 50);

    try {
      const res = await sendChatMessageApi(authToken, cleanTarget, trimmed);
      const createdMessage =
        res?.data?.message || (res?.data && res.data._id ? res.data : null);
      if (res?.success && createdMessage) {
        setMessages((prev) => prev.map((m) => (m._id === tempId ? createdMessage : m)));
        loadConversations(true);
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 80);
      } else {
        setMessages((prev) => prev.filter((m) => m._id !== tempId));
        if (typeof overrideText !== 'string') setInputText(trimmed);
        onShowToast?.(res?.message || 'Failed to send message', 'error');
      }
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m._id !== tempId));
      if (typeof overrideText !== 'string') setInputText(trimmed);
      onShowToast?.(err?.message || 'Network error while sending message', 'error');
    } finally {
      isSendingRef.current = false;
      setSending(false);
    }
  };

  const runModalUserSearch = async (query) => {
    if (!authToken) return;
    const reqId = ++modalSearchReqIdRef.current;
    setSearching(true);
    setModalSearchError('');
    try {
      const res = await searchChatUsersApi(authToken, query);
      if (reqId !== modalSearchReqIdRef.current) return;
      if (res?.success) {
        setSearchResults(res.data?.users || []);
      } else {
        setSearchResults([]);
        setModalSearchError(res?.message || 'Failed to search users');
      }
    } catch (err) {
      if (reqId !== modalSearchReqIdRef.current) return;
      console.warn('User search error:', err.message);
      setSearchResults([]);
      setModalSearchError(err?.message || 'Network error while searching');
    } finally {
      if (reqId === modalSearchReqIdRef.current) {
        setSearching(false);
      }
    }
  };

  const handleSearchUsers = (query) => {
    setSearchQuery(query);
    if (!authToken) return;
    if (modalDebounceRef.current) {
      clearTimeout(modalDebounceRef.current);
    }
    modalDebounceRef.current = setTimeout(() => {
      runModalUserSearch(query);
    }, 220);
  };

  const openNewChatModal = () => {
    setSearchQuery('');
    setModalSearchError('');
    setShowNewChatModal(true);
    runModalUserSearch('');
  };

  // =====================================
  // THREAD VIEW (1-ON-1 CHAT)
  // =====================================
  if (activeUsername) {
    return (
      <KeyboardAvoidingView
        style={[styles.container, isLight && { backgroundColor: colors.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 20}
      >
        <View style={[styles.threadHeader, isLight && { backgroundColor: '#ffffff', borderBottomColor: colors.surfaceBorder }]}>
          <TouchableOpacity
            style={[styles.backBtn, isLight && { backgroundColor: '#f1f5f9' }]}
            onPress={() => {
              setActiveUsername(null);
              setTargetProfile(null);
              setMessages([]);
              loadConversations(true);
            }}
            activeOpacity={0.75}
          >
            <Text style={[styles.backBtnText, isLight && { color: colors.text }]}>←</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.threadUserRow}
            onPress={() => onViewProfile?.(activeUsername)}
            activeOpacity={0.8}
          >
            <Image
              source={{
                uri: getProfileAvatar(
                  targetProfile?.photoUrl,
                  targetProfile?.name || activeUsername
                ),
              }}
              style={styles.threadAvatar}
            />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[styles.threadName, isLight && { color: colors.text }]} numberOfLines={1}>
                {targetProfile?.name || `@${activeUsername}`}
              </Text>
              <Text style={[styles.threadMeta, isLight && { color: colors.textSecondary }]} numberOfLines={1}>
                @{activeUsername}
                {targetProfile?.category ? ` • ${targetProfile.category}` : ''}
              </Text>
            </View>
          </TouchableOpacity>

          {targetProfile?.contactDetails?.showPhone &&
            targetProfile?.contactDetails?.phone && (
              <TouchableOpacity
                style={styles.callHeaderBtn}
                onPress={() => {
                  const rawPhone = String(targetProfile.contactDetails.phone).trim();
                  if (!rawPhone) return;
                  Linking.openURL(`tel:${rawPhone}`).catch(() => {
                    onShowToast?.('Unable to open phone dialer', 'error');
                  });
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.callHeaderBtnText}>📞 Call</Text>
              </TouchableOpacity>
            )}

          <TouchableOpacity
            style={styles.viewProfilePill}
            onPress={() => onViewProfile?.(activeUsername)}
          >
            <Text style={styles.viewProfilePillText}>Profile</Text>
          </TouchableOpacity>
        </View>

        {loadingThread ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#10b981" />
            <Text style={styles.mutedText}>Loading messages...</Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyboardShouldPersistTaps="handled"
            keyExtractor={(item, idx) => String(item._id || idx)}
            contentContainerStyle={styles.messagesList}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
            renderItem={({ item }) => {
              const senderIdStr = String(item.senderId?._id || item.senderId || '');
              const isMine = Boolean(currentUserId) && senderIdStr === String(currentUserId);
              return (
                <View
                  style={[
                    styles.bubbleRow,
                    isMine ? styles.bubbleRowMine : styles.bubbleRowTheirs,
                  ]}
                >
                  <View
                    style={[
                      styles.bubble,
                      isMine ? styles.bubbleMine : styles.bubbleTheirs,
                    ]}
                  >
                    <Text style={styles.bubbleText}>{item.text}</Text>
                    <Text style={styles.bubbleTime}>
                      {formatMessageTime(item.createdAt)}
                      {isMine ? (item.read ? '  ✓✓' : '  ✓') : ''}
                    </Text>
                  </View>
                </View>
              );
            }}
            ListEmptyComponent={
              <View style={styles.emptyThreadBox}>
                <Text style={styles.emptyEmoji}>💬</Text>
                <Text style={[styles.emptyTitle, isLight && { color: colors.text }]}>Start a conversation</Text>
                <Text style={styles.mutedText}>
                  Tap a quick starter below or type your message to @{activeUsername}.
                </Text>
                <View style={styles.quickStarterWrap}>
                  {QUICK_STARTERS.map((starter) => (
                    <TouchableOpacity
                      key={starter}
                      style={styles.quickStarterChip}
                      onPress={() => handleSendMessage(starter)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.quickStarterText}>{starter}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            }
          />
        )}

        <View style={[styles.inputBar, isLight && { backgroundColor: '#ffffff', borderTopColor: colors.surfaceBorder }]}>
          <TextInput
            style={[styles.chatInput, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1', color: colors.text }]}
            value={inputText}
            onChangeText={setInputText}
            placeholder={`Message @${activeUsername}...`}
            placeholderTextColor="#64748b"
            multiline
            maxLength={1000}
          />
          <TouchableOpacity
            style={[
              styles.sendBtn,
              (!inputText.trim() || sending) && styles.sendBtnDisabled,
            ]}
            onPress={() => handleSendMessage()}
            disabled={!inputText.trim() || sending}
            activeOpacity={0.8}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#020617" />
            ) : (
              <Text style={styles.sendBtnText}>Send</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  // =====================================
  // CONVERSATIONS LIST VIEW
  // =====================================
  const trimmedInline = inlineQuery.trim().toLowerCase();
  const qNoAt = trimmedInline.replace(/^@+/, '');
  const filteredConvs = trimmedInline
    ? conversations.filter((c) => {
        const other = c.otherProfile || {};
        return (
          other.name?.toLowerCase().includes(trimmedInline) ||
          (qNoAt && other.username?.toLowerCase().includes(qNoAt)) ||
          c.lastMessage?.text?.toLowerCase().includes(trimmedInline)
        );
      })
    : conversations;

  const existingUsernames = new Set(
    filteredConvs.map((c) => c.otherProfile?.username?.toLowerCase()).filter(Boolean)
  );
  const matchingPeople = inlinePeople.filter(
    (u) => u.username && !existingUsernames.has(u.username.toLowerCase())
  );
  const showInlinePeopleSection =
    trimmedInline.length > 0 &&
    (searchingInline || matchingPeople.length > 0 || Boolean(inlineSearchError) || filteredConvs.length === 0);

  return (
    <View style={[styles.container, isLight && { backgroundColor: colors.background }]}>
      <View style={[styles.listHeader, isLight && { borderBottomColor: colors.surfaceBorder }]}>
        <View style={{ flex: 1, minWidth: 0, paddingRight: 10 }}>
          <Text style={[styles.screenTitle, isLight && { color: colors.text }]} numberOfLines={1}>Messages</Text>
          <Text style={[styles.screenSubtitle, isLight && { color: colors.textSecondary }]} numberOfLines={1}>Tap anyone to start a 1-on-1 chat</Text>
        </View>
        <TouchableOpacity
          style={styles.newChatBtn}
          onPress={openNewChatModal}
          activeOpacity={0.8}
        >
          <Text style={styles.newChatBtnText} numberOfLines={1}>+ New Chat</Text>
        </TouchableOpacity>
      </View>

      {/* Always-Visible Search Bar (Searches Conversations + All People) */}
      <View style={[styles.inlineSearchWrapper, isLight && { backgroundColor: '#ffffff', borderColor: colors.surfaceBorder }]}>
        <Text style={styles.inlineSearchIcon}>🔍</Text>
        <TextInput
          style={[styles.inlineSearchInput, isLight && { color: colors.text }]}
          value={inlineQuery}
          onChangeText={setInlineQuery}
          placeholder="Search people by name, @username, or phone..."
          placeholderTextColor="#64748b"
          autoCorrect={false}
          autoCapitalize="none"
        />
        {inlineQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => {
              setInlineQuery('');
              setInlinePeople([]);
            }}
            style={styles.inlineClearBtn}
          >
            <Text style={styles.inlineClearText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {loadingConvs && conversations.length === 0 ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#10b981" />
          <Text style={styles.mutedText}>Loading conversations...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredConvs}
          keyExtractor={(item) => String(item._id)}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.convListContent}
          ListHeaderComponent={
            <>
              {/* Quick-Connect Strip when not searching */}
              {!trimmedInline && suggestedPeople.length > 0 && (
                <View style={styles.quickPeopleSection}>
                  <Text style={styles.sectionMiniLabel}>QUICK CHAT WITH PEOPLE</Text>
                  <FlatList
                    horizontal
                    data={suggestedPeople.slice(0, 12)}
                    keyExtractor={(u, idx) => String(u._id || u.username || idx)}
                    showsHorizontalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={{ gap: 10, paddingVertical: 4 }}
                    renderItem={({ item: u }) => (
                      <TouchableOpacity
                        style={[
                          styles.quickPersonPill,
                          isLight && { backgroundColor: '#ffffff', borderColor: 'rgba(15, 23, 42, 0.1)' },
                        ]}
                        onPress={() => handleOpenConversation(u.username)}
                        activeOpacity={0.8}
                      >
                        <Image
                          source={{ uri: getProfileAvatar(u.photoUrl, u.name || u.username) }}
                          style={styles.quickPersonAvatar}
                        />
                        <Text style={[styles.quickPersonName, isLight && { color: colors.text }]} numberOfLines={1}>
                          {u.name || u.username}
                        </Text>
                      </TouchableOpacity>
                    )}
                  />
                </View>
              )}

              {/* People search results directly inline */}
              {showInlinePeopleSection && (
                <View style={[styles.inlinePeopleBox, isLight && { backgroundColor: '#ffffff', borderColor: 'rgba(16, 185, 129, 0.3)' }]}>
                  <Text style={styles.sectionMiniLabel}>
                    PEOPLE MATCHING "{inlineQuery.trim()}"
                  </Text>
                  {searchingInline ? (
                    <ActivityIndicator color="#10b981" style={{ marginVertical: 12 }} />
                  ) : inlineSearchError ? (
                    <Text style={[styles.mutedText, { paddingVertical: 12 }]}>
                      {inlineSearchError}
                    </Text>
                  ) : matchingPeople.length > 0 ? (
                    matchingPeople.map((u, idx) => (
                      <TouchableOpacity
                        key={u._id || u.username || idx}
                        style={[styles.userSearchRow, isLight && { borderBottomColor: colors.surfaceBorder }]}
                        onPress={() => handleOpenConversation(u.username)}
                        activeOpacity={0.75}
                      >
                        <Image
                          source={{ uri: getProfileAvatar(u.photoUrl, u.name || u.username) }}
                          style={styles.userSearchAvatar}
                        />
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <Text style={[styles.userSearchName, isLight && { color: colors.text }]} numberOfLines={1}>
                            {u.name || `@${u.username}`}
                          </Text>
                          <Text style={[styles.userSearchMeta, isLight && { color: colors.textSecondary }]} numberOfLines={1}>
                            @{u.username}
                            {u.category ? ` • ${u.category}` : ''}
                          </Text>
                        </View>
                        <View style={styles.inlineChatPill}>
                          <Text style={styles.inlineChatPillText}>Chat →</Text>
                        </View>
                      </TouchableOpacity>
                    ))
                  ) : filteredConvs.length === 0 ? (
                    <Text style={[styles.mutedText, { paddingVertical: 12 }]}>
                      No people found matching "{inlineQuery.trim()}".
                    </Text>
                  ) : null}
                </View>
              )}

              {filteredConvs.length > 0 && (
                <Text style={[styles.sectionMiniLabel, { marginBottom: 8 }]}>
                  RECENT CONVERSATIONS
                </Text>
              )}
            </>
          }
          renderItem={({ item }) => {
            const other = item.otherProfile || {};
            const unread = item.unreadCount || 0;
            return (
              <TouchableOpacity
                style={[styles.convCard, isLight && { backgroundColor: '#ffffff', borderColor: colors.surfaceBorder }]}
                onPress={() => handleOpenConversation(other.username)}
                activeOpacity={0.75}
              >
                <Image
                  source={{ uri: getProfileAvatar(other.photoUrl, other.name || other.username) }}
                  style={styles.convAvatar}
                />
                <View style={styles.convBody}>
                  <View style={styles.convTopRow}>
                    <Text style={[styles.convName, isLight && { color: colors.text }]} numberOfLines={1}>
                      {other.name || `@${other.username}`}
                    </Text>
                    <Text style={styles.convTime}>
                      {formatRelativeDate(item.lastMessage?.createdAt || item.updatedAt)}
                    </Text>
                  </View>
                  <View style={styles.convBottomRow}>
                    <Text
                      style={[styles.convPreview, isLight && { color: colors.textSecondary }, unread > 0 && styles.convPreviewUnread, unread > 0 && isLight && { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {item.lastMessage?.text || `@${other.username} • Tap to chat`}
                    </Text>
                    {unread > 0 && (
                      <View style={styles.unreadBadge}>
                        <Text style={styles.unreadBadgeText}>{unread}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            trimmedInline ? null : (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyEmoji}>💬</Text>
                <Text style={[styles.emptyTitle, isLight && { color: colors.text }]}>No messages yet</Text>
                <Text style={styles.mutedText}>
                  Search above or tap any person to start chatting right away.
                </Text>
                <TouchableOpacity
                  style={[styles.newChatBtn, { marginTop: 16 }]}
                  onPress={openNewChatModal}
                >
                  <Text style={styles.newChatBtnText}>Find People to Chat</Text>
                </TouchableOpacity>
              </View>
            )
          }
        />
      )}

      {/* New Chat User Search Modal */}
      <Modal
        visible={showNewChatModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowNewChatModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[styles.modalSheet, isLight && { backgroundColor: '#ffffff' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && { color: colors.text }]}>Start New Chat</Text>
              <TouchableOpacity
                onPress={() => setShowNewChatModal(false)}
                style={[styles.modalCloseBtn, isLight && { backgroundColor: '#f1f5f9' }]}
              >
                <Text style={[styles.modalCloseText, isLight && { color: colors.text }]}>✕</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.modalSearchInput, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1', color: colors.text }]}
              value={searchQuery}
              onChangeText={handleSearchUsers}
              placeholder="Search by name, @username, phone, or category..."
              placeholderTextColor="#64748b"
              autoCorrect={false}
              autoCapitalize="none"
            />

            {searching ? (
              <ActivityIndicator color="#10b981" style={{ marginVertical: 20 }} />
            ) : (
              <FlatList
                style={{ flex: 1 }}
                data={searchResults}
                keyboardShouldPersistTaps="handled"
                keyExtractor={(item, idx) => String(item._id || item.username || idx)}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.userSearchRow, isLight && { borderBottomColor: colors.surfaceBorder }]}
                    onPress={() => {
                      setShowNewChatModal(false);
                      handleOpenConversation(item.username);
                    }}
                    activeOpacity={0.75}
                  >
                    <Image
                      source={{ uri: getProfileAvatar(item.photoUrl, item.name || item.username) }}
                      style={styles.userSearchAvatar}
                    />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={[styles.userSearchName, isLight && { color: colors.text }]} numberOfLines={1}>
                        {item.name || `@${item.username}`}
                      </Text>
                      <Text style={[styles.userSearchMeta, isLight && { color: colors.textSecondary }]} numberOfLines={1}>
                        @{item.username}
                        {item.category ? ` • ${item.category}` : ''}
                      </Text>
                    </View>
                    <View style={styles.inlineChatPill}>
                      <Text style={styles.inlineChatPillText}>Chat →</Text>
                    </View>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <Text style={[styles.mutedText, { textAlign: 'center', marginTop: 20 }]}>
                    {modalSearchError || 'No users found.'}
                  </Text>
                }
              />
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712',
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  screenTitle: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: '800',
  },
  screenSubtitle: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 2,
  },
  newChatBtn: {
    backgroundColor: '#10b981',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  newChatBtnText: {
    color: '#020617',
    fontSize: 13,
    fontWeight: '800',
  },
  convListContent: {
    padding: 12,
    flexGrow: 1,
  },
  convCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
  },
  convAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1e293b',
    marginRight: 12,
  },
  convBody: {
    flex: 1,
    minWidth: 0,
  },
  convTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  convName: {
    color: '#f8fafc',
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  convTime: {
    color: '#64748b',
    fontSize: 11,
  },
  convBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  convPreview: {
    color: '#94a3b8',
    fontSize: 13,
    flex: 1,
    marginRight: 8,
  },
  convPreviewUnread: {
    color: '#f8fafc',
    fontWeight: '600',
  },
  unreadBadge: {
    backgroundColor: '#10b981',
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadBadgeText: {
    color: '#020617',
    fontSize: 11,
    fontWeight: '800',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 28,
  },
  emptyThreadBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 28,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyTitle: {
    color: '#f8fafc',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
  },
  mutedText: {
    color: '#94a3b8',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
  },
  threadHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#0f172a',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  backBtnText: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '700',
  },
  threadUserRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  threadAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#1e293b',
    marginRight: 10,
  },
  threadName: {
    color: '#f8fafc',
    fontSize: 15,
    fontWeight: '700',
  },
  threadMeta: {
    color: '#94a3b8',
    fontSize: 12,
  },
  callHeaderBtn: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.5)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginLeft: 8,
  },
  callHeaderBtnText: {
    color: '#34d399',
    fontSize: 12,
    fontWeight: '800',
  },
  viewProfilePill: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginLeft: 8,
  },
  viewProfilePillText: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: '700',
  },
  messagesList: {
    padding: 14,
    flexGrow: 1,
  },
  bubbleRow: {
    marginBottom: 10,
    flexDirection: 'row',
  },
  bubbleRowMine: {
    justifyContent: 'flex-end',
  },
  bubbleRowTheirs: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '78%',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleMine: {
    backgroundColor: '#10b981',
    borderBottomRightRadius: 4,
  },
  bubbleTheirs: {
    backgroundColor: '#1e293b',
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    color: '#f8fafc',
    fontSize: 14,
    lineHeight: 20,
  },
  bubbleTime: {
    color: 'rgba(248, 250, 252, 0.72)',
    fontSize: 10,
    marginTop: 4,
    textAlign: 'right',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#0f172a',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  chatInput: {
    flex: 1,
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#f8fafc',
    fontSize: 14,
    maxHeight: 100,
    marginRight: 8,
  },
  sendBtn: {
    backgroundColor: '#10b981',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.45,
  },
  sendBtnText: {
    color: '#020617',
    fontSize: 13,
    fontWeight: '800',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.85)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#0f172a',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 28 : 18,
    height: '78%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '800',
  },
  modalCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseText: {
    color: '#cbd5e1',
    fontSize: 14,
    fontWeight: '700',
  },
  modalSearchInput: {
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#f8fafc',
    fontSize: 14,
    marginBottom: 10,
  },
  userSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  userSearchAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#1e293b',
    marginRight: 12,
  },
  userSearchName: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: '700',
  },
  userSearchMeta: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 2,
  },
  chatArrow: {
    fontSize: 18,
    marginLeft: 8,
  },
  inlineSearchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 14,
    marginHorizontal: 12,
    marginTop: 10,
    marginBottom: 4,
    paddingHorizontal: 12,
    height: 44,
  },
  inlineSearchIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  inlineSearchInput: {
    flex: 1,
    color: '#f8fafc',
    fontSize: 13,
    paddingVertical: 6,
  },
  inlineClearBtn: {
    padding: 6,
  },
  inlineClearText: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '700',
  },
  sectionMiniLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#64748b',
    letterSpacing: 0.9,
    marginBottom: 6,
  },
  quickPeopleSection: {
    marginBottom: 14,
  },
  quickPersonPill: {
    width: 72,
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  quickPersonAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1e293b',
    marginBottom: 6,
  },
  quickPersonName: {
    color: '#e2e8f0',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  inlinePeopleBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
  },
  inlineChatPill: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    marginLeft: 8,
  },
  inlineChatPillText: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '800',
  },
  quickStarterWrap: {
    marginTop: 14,
    gap: 8,
    width: '100%',
  },
  quickStarterChip: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  quickStarterText: {
    color: '#34d399',
    fontSize: 12,
    fontWeight: '700',
  },
});
