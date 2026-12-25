
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Modal
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@TH01_NOTES';

const categories = ['Tất cả', 'Học tập', 'Công việc', 'Cá nhân'];

const colors = ['#E9E5FF', '#DDF5EC', '#FFF0D9', '#DDEEFF'];

const initialNotes = [
  {
    id: '1',
    title: 'Kế hoạch học tập',
    content: 'Hoàn thành bài tập React Native.\nÔn tập JavaScript.',
    category: 'Học tập',
    date: '25/12/2026',
    color: '#E9E5FF',
    pinned: true
  },
  {
    id: '2',
    title: 'Công việc hôm nay',
    content: 'Hoàn thành bài thực hành TH01.',
    category: 'Công việc',
    date: '25/12/2026',
    color: '#DDF5EC',
    pinned: false
  },
  {
    id: '3',
    title: 'Ý tưởng cá nhân',
    content: 'Thiết kế ứng dụng ghi chú đẹp và dễ sử dụng.',
    category: 'Cá nhân',
    date: '25/12/2026',
    color: '#FFF0D9',
    pinned: false
  }
];

export default function App() {
  const [notes, setNotes] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const [screen, setScreen] = useState('home');
  const [selectedNote, setSelectedNote] = useState(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Tất cả');

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [noteCategory, setNoteCategory] = useState('Cá nhân');
  const [editingId, setEditingId] = useState(null);

  const [deleteVisible, setDeleteVisible] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);

  // Đọc dữ liệu khi khởi động
  useEffect(() => {
    const loadData = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);

        if (saved !== null) {
          setNotes(JSON.parse(saved));
        } else {
          await AsyncStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(initialNotes)
          );
          setNotes(initialNotes);
        }
      } catch (error) {
        setNotes(initialNotes);
      } finally {
        setLoaded(true);
      }
    };

    loadData();
  }, []);

  // Lưu dữ liệu và cập nhật giao diện cùng lúc
  const updateNotes = async newNotes => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(newNotes)
      );

      setNotes(newNotes);
    } catch (error) {
      showMessage('Lỗi', 'Không thể lưu dữ liệu ghi chú.');
    }
  };

  const showMessage = (heading, message) => {
    setMessageTitle(heading);
    setMessageText(message);
    setMessageVisible(true);
  };

  const [messageVisible, setMessageVisible] = useState(false);
  const [messageTitle, setMessageTitle] = useState('');
  const [messageText, setMessageText] = useState('');

  const today = () => new Date().toLocaleDateString('vi-VN');

  // Sắp xếp ghi chú ghim lên đầu
  const sortedNotes = [...notes].sort((a, b) => {
    if (a.pinned === b.pinned) return 0;
    return a.pinned ? -1 : 1;
  });

  // Tìm kiếm và lọc danh mục
  const filteredNotes = sortedNotes.filter(note => {
    const keyword = search.trim().toLowerCase();

    const matchSearch =
      note.title.toLowerCase().includes(keyword) ||
      note.content.toLowerCase().includes(keyword);

    const matchCategory =
      category === 'Tất cả' || note.category === category;

    return matchSearch && matchCategory;
  });

  // Mở màn hình thêm
  const openAdd = () => {
    setEditingId(null);
    setSelectedNote(null);
    setTitle('');
    setContent('');
    setNoteCategory('Cá nhân');
    setScreen('editor');
  };

  // Mở màn hình sửa
  const openEdit = note => {
    setEditingId(note.id);
    setSelectedNote(note);
    setTitle(note.title);
    setContent(note.content);
    setNoteCategory(note.category);
    setScreen('editor');
  };

  // Thêm hoặc cập nhật
  const saveNote = async () => {
    if (!title.trim()) {
      showMessage('Thông báo', 'Vui lòng nhập tiêu đề ghi chú!');
      return;
    }

    if (!content.trim()) {
      showMessage('Thông báo', 'Vui lòng nhập nội dung ghi chú!');
      return;
    }

    let newNotes;

    if (editingId) {
      newNotes = notes.map(note =>
        note.id === editingId
          ? {
              ...note,
              title: title.trim(),
              content: content.trim(),
              category: noteCategory,
              date: today()
            }
          : note
      );
    } else {
      const newNote = {
        id: Date.now().toString(),
        title: title.trim(),
        content: content.trim(),
        category: noteCategory,
        date: today(),
        color: colors[Math.floor(Math.random() * colors.length)],
        pinned: false
      };

      newNotes = [newNote, ...notes];
    }

    await updateNotes(newNotes);

    setEditingId(null);
    setSelectedNote(null);
    setScreen('home');

    showMessage(
      'Thành công',
      editingId ? 'Đã cập nhật ghi chú!' : 'Đã thêm ghi chú mới!'
    );
  };

  // Ghim hoặc bỏ ghim
  const togglePin = async note => {
    const updatedNote = {
      ...note,
      pinned: !note.pinned
    };

    const newNotes = notes.map(item =>
      item.id === note.id ? updatedNote : item
    );

    await updateNotes(newNotes);
    setSelectedNote(updatedNote);

    showMessage(
      'Thông báo',
      updatedNote.pinned
        ? 'Đã ghim ghi chú lên đầu danh sách!'
        : 'Đã bỏ ghim ghi chú!'
    );
  };

  // Mở hộp thoại xóa
  const confirmDelete = note => {
    setNoteToDelete(note);
    setDeleteVisible(true);
  };

  // Thực hiện xóa thật sự
  const deleteNote = async () => {
    if (!noteToDelete) return;

    const newNotes = notes.filter(
      item => item.id !== noteToDelete.id
    );

    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(newNotes)
      );

      setNotes(newNotes);
      setSelectedNote(null);
      setNoteToDelete(null);
      setDeleteVisible(false);
      setScreen('home');

      showMessage('Thành công', 'Đã xóa ghi chú!');
    } catch (error) {
      setDeleteVisible(false);
      showMessage('Lỗi', 'Không thể xóa ghi chú. Vui lòng thử lại.');
    }
  };

  // Xóa tất cả
  const deleteAll = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([]));
      setNotes([]);
      setSelectedNote(null);
      setScreen('home');
      setDeleteVisible(false);
      showMessage('Thành công', 'Đã xóa toàn bộ ghi chú!');
    } catch (error) {
      showMessage('Lỗi', 'Không thể xóa dữ liệu.');
    }
  };

  const renderHeader = (heading, subtitle) => (
    <View style={styles.header}>
      <View>
        <Text style={styles.headerTitle}>{heading}</Text>
        <Text style={styles.headerSubtitle}>{subtitle}</Text>
      </View>
      <View style={styles.logo}>
        <Text style={{ fontSize: 25 }}>📝</Text>
      </View>
    </View>
  );

  // Thẻ ghi chú
  const renderNote = note => (
    <TouchableOpacity
      key={note.id}
      style={[styles.noteCard, { backgroundColor: note.color }]}
      activeOpacity={0.85}
      onPress={() => {
        setSelectedNote(note);
        setScreen('detail');
      }}
    >
      <View style={styles.noteTop}>
        <Text style={styles.noteCategory}>{note.category}</Text>

        <TouchableOpacity
          style={styles.pinIcon}
          onPress={() => togglePin(note)}
        >
          <Text style={{ fontSize: 21 }}>
            {note.pinned ? '📌' : '☆'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.noteTitle}>{note.title}</Text>

      <Text style={styles.noteContent} numberOfLines={3}>
        {note.content}
      </Text>

      <View style={styles.noteBottom}>
        <Text style={styles.noteDate}>📅 {note.date}</Text>
        <Text style={styles.noteArrow}>›</Text>
      </View>
    </TouchableOpacity>
  );

  // Trang chủ
  const renderHome = () => (
    <View style={styles.page}>
      {renderHeader('Ghi chú của tôi', 'Lưu giữ những điều quan trọng')}

      <View style={styles.searchBox}>
        <Text style={{ fontSize: 19 }}>🔍</Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm ghi chú..."
          value={search}
          onChangeText={setSearch}
        />

        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={{ color: '#6257D9', fontSize: 18 }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.stats}>
        <View>
          <Text style={styles.statsNumber}>{notes.length}</Text>
          <Text style={styles.statsLabel}>Tổng ghi chú</Text>
        </View>

        <View>
          <Text style={styles.statsNumber}>
            {notes.filter(n => n.pinned).length}
          </Text>
          <Text style={styles.statsLabel}>Đã ghim</Text>
        </View>

        <View>
          <Text style={styles.statsNumber}>
            {notes.filter(n => n.category === 'Học tập').length}
          </Text>
          <Text style={styles.statsLabel}>Học tập</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Danh mục</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryList}
      >
        {categories.map(item => (
          <TouchableOpacity
            key={item}
            onPress={() => setCategory(item)}
            style={[
              styles.categoryButton,
              category === item && styles.categoryActive
            ]}
          >
            <Text
              style={[
                styles.categoryText,
                category === item && styles.categoryTextActive
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Danh sách ghi chú</Text>
        <Text style={styles.countText}>
          {filteredNotes.length} ghi chú
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {filteredNotes.length > 0 ? (
          filteredNotes.map(renderNote)
        ) : (
          <View style={styles.empty}>
            <Text style={{ fontSize: 45 }}>📭</Text>
            <Text style={styles.emptyTitle}>Chưa có ghi chú</Text>
            <Text style={styles.emptyText}>
              Nhấn dấu + để tạo ghi chú mới.
            </Text>
          </View>
        )}
        <View style={{ height: 90 }} />
      </ScrollView>
    </View>
  );

  // Trang thêm / sửa
  const renderEditor = () => (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.subHeader}>
        <TouchableOpacity onPress={() => setScreen('home')}>
          <Text style={styles.backButton}>‹ Quay lại</Text>
        </TouchableOpacity>

        <Text style={styles.subTitle}>
          {editingId ? 'Chỉnh sửa ghi chú' : 'Ghi chú mới'}
        </Text>

        <View style={{ width: 60 }} />
      </View>

      <ScrollView keyboardShouldPersistTaps="handled">
        <Text style={styles.inputLabel}>Tiêu đề</Text>

        <TextInput
          style={styles.titleInput}
          placeholder="Nhập tiêu đề ghi chú..."
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.inputLabel}>Danh mục</Text>

        <View style={styles.editorCategories}>
          {categories.filter(c => c !== 'Tất cả').map(item => (
            <TouchableOpacity
              key={item}
              onPress={() => setNoteCategory(item)}
              style={[
                styles.categoryButton,
                noteCategory === item && styles.categoryActive
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  noteCategory === item && styles.categoryTextActive
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.inputLabel}>Nội dung</Text>

        <TextInput
          style={styles.contentInput}
          placeholder="Viết nội dung ghi chú tại đây..."
          multiline
          textAlignVertical="top"
          value={content}
          onChangeText={setContent}
        />

        <TouchableOpacity
          style={styles.saveButton}
          onPress={saveNote}
        >
          <Text style={styles.saveButtonText}>
            💾 {editingId ? 'CẬP NHẬT GHI CHÚ' : 'LƯU GHI CHÚ'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  // Trang chi tiết
  const renderDetail = () => (
    <View style={styles.page}>
      <View style={styles.subHeader}>
        <TouchableOpacity onPress={() => setScreen('home')}>
          <Text style={styles.backButton}>‹ Quay lại</Text>
        </TouchableOpacity>

        <Text style={styles.subTitle}>Chi tiết ghi chú</Text>

        <TouchableOpacity
          onPress={() => openEdit(selectedNote)}
        >
          <Text style={styles.editText}>Sửa</Text>
        </TouchableOpacity>
      </View>

      {selectedNote && (
        <ScrollView>
          <View
            style={[
              styles.detailCard,
              { backgroundColor: selectedNote.color }
            ]}
          >
            <View style={styles.noteTop}>
              <Text style={styles.noteCategory}>
                {selectedNote.category}
              </Text>
              <Text style={{ fontSize: 21 }}>
                {selectedNote.pinned ? '📌' : ''}
              </Text>
            </View>

            <Text style={styles.detailTitle}>
              {selectedNote.title}
            </Text>

            <Text style={styles.noteDate}>
              📅 {selectedNote.date}
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Nội dung ghi chú</Text>

          <View style={styles.contentCard}>
            <Text style={styles.detailContent}>
              {selectedNote.content}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.pinButton}
            onPress={() => togglePin(selectedNote)}
          >
            <Text style={styles.pinText}>
              {selectedNote.pinned ? '📌 BỎ GHIM' : '📌 GHIM GHI CHÚ'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.editButton}
            onPress={() => openEdit(selectedNote)}
          >
            <Text style={styles.editButtonText}>
              ✏️ CHỈNH SỬA GHI CHÚ
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteButton}
            activeOpacity={0.7}
            onPress={() => confirmDelete(selectedNote)}
          >
            <Text style={styles.deleteText}>
              🗑 XÓA GHI CHÚ
            </Text>
          </TouchableOpacity>

          <View style={{ height: 30 }} />
        </ScrollView>
      )}
    </View>
  );

  // Trang cài đặt
  const renderSettings = () => (
    <View style={styles.page}>
      {renderHeader('Cài đặt', 'Thông tin ứng dụng')}

      <View style={styles.profileCard}>
        <Text style={{ fontSize: 45 }}>👤</Text>
        <Text style={styles.profileName}>Người dùng</Text>
        <Text style={styles.profileEmail}>Ứng dụng ghi chú cá nhân</Text>
      </View>

      <Text style={styles.sectionTitle}>Thông tin ứng dụng</Text>

      {[
        ['📝', 'Tên ứng dụng', 'Ghi chú của tôi'],
        ['📂', 'Tổng ghi chú', `${notes.length} ghi chú`],
        ['📌', 'Đã ghim', `${notes.filter(n => n.pinned).length} ghi chú`],
        ['💾', 'Lưu trữ', 'AsyncStorage'],
        ['📱', 'Nền tảng', 'React Native - Expo']
      ].map((item, index) => (
        <View style={styles.settingItem} key={index}>
          <Text style={{ fontSize: 22, marginRight: 13 }}>{item[0]}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.settingTitle}>{item[1]}</Text>
            <Text style={styles.settingValue}>{item[2]}</Text>
          </View>
        </View>
      ))}

      <TouchableOpacity
        style={styles.clearButton}
        onPress={() => {
          setNoteToDelete(null);
          setDeleteVisible(true);
        }}
      >
        <Text style={styles.deleteText}>🗑 XÓA TẤT CẢ GHI CHÚ</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>
        TH01 - Ứng dụng ghi chú đa màn hình
      </Text>
    </View>
  );

  if (!loaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#6257D9" />
        <Text style={{ marginTop: 12 }}>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#F7F8FC" barStyle="dark-content" />

      {screen === 'home' && renderHome()}
      {screen === 'editor' && renderEditor()}
      {screen === 'detail' && renderDetail()}
      {screen === 'settings' && renderSettings()}

      {screen !== 'editor' && screen !== 'detail' && (
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={styles.tab}
            onPress={() => setScreen('home')}
          >
            <Text style={{ fontSize: 21 }}>🏠</Text>
            <Text style={screen === 'home' ? styles.activeTab : styles.tabText}>
              Trang chủ
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.addCircle}
            onPress={openAdd}
          >
            <Text style={{ fontSize: 30, color: '#FFF' }}>+</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tab}
            onPress={() => setScreen('settings')}
          >
            <Text style={{ fontSize: 21 }}>⚙️</Text>
            <Text style={screen === 'settings' ? styles.activeTab : styles.tabText}>
              Cài đặt
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Hộp thoại thông báo */}
      <Modal
        visible={messageVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMessageVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>{messageTitle}</Text>
            <Text style={styles.dialogMessage}>{messageText}</Text>

            <TouchableOpacity
              style={styles.dialogButton}
              onPress={() => setMessageVisible(false)}
            >
              <Text style={styles.dialogButtonText}>ĐỒNG Ý</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Hộp thoại xác nhận xóa */}
      <Modal
        visible={deleteVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>XÁC NHẬN XÓA</Text>

            <Text style={styles.dialogMessage}>
              {noteToDelete
                ? `Bạn có chắc chắn muốn xóa ghi chú "${noteToDelete.title}" không?`
                : 'Bạn có chắc chắn muốn xóa toàn bộ ghi chú không?'}
            </Text>

            <View style={styles.dialogActions}>
              <TouchableOpacity
                style={styles.cancelDialogButton}
                onPress={() => {
                  setDeleteVisible(false);
                  setNoteToDelete(null);
                }}
              >
                <Text style={styles.cancelDialogText}>HỦY</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmDialogButton}
                onPress={() => {
                  if (noteToDelete) {
                    deleteNote();
                  } else {
                    deleteAll();
                  }
                }}
              >
                <Text style={styles.confirmDialogText}>ĐỒNG Ý XÓA</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FC'
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7F8FC'
  },
  page: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22
  },
  headerTitle: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#24264A'
  },
  headerSubtitle: {
    color: '#9294A8',
    marginTop: 5,
    fontSize: 13
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#E9E5FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 52,
    marginBottom: 18
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14
  },
  stats: {
    backgroundColor: '#6257D9',
    borderRadius: 18,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 23
  },
  statsNumber: {
    color: '#FFF',
    fontSize: 25,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  statsLabel: {
    color: '#E4E1FF',
    marginTop: 5,
    fontSize: 12
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#292B4B',
    marginBottom: 12
  },
  categoryList: {
    maxHeight: 45,
    marginBottom: 20
  },
  categoryButton: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    paddingHorizontal: 17,
    paddingVertical: 10,
    marginRight: 9,
    marginBottom: 8
  },
  categoryActive: {
    backgroundColor: '#6257D9'
  },
  categoryText: {
    color: '#77798E',
    fontSize: 13
  },
  categoryTextActive: {
    color: '#FFF',
    fontWeight: 'bold'
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  countText: {
    color: '#999',
    fontSize: 12
  },
  noteCard: {
    borderRadius: 17,
    padding: 17,
    marginBottom: 13
  },
  noteTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  pinIcon: {
    padding: 5
  },
  noteCategory: {
    color: '#6257D9',
    fontWeight: 'bold',
    fontSize: 12
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#292B4B',
    marginTop: 12
  },
  noteContent: {
    fontSize: 13,
    color: '#686A7D',
    lineHeight: 21,
    marginTop: 7
  },
  noteBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 13,
    alignItems: 'center'
  },
  noteDate: {
    fontSize: 11,
    color: '#88899B'
  },
  noteArrow: {
    fontSize: 23,
    color: '#6257D9'
  },
  empty: {
    alignItems: 'center',
    padding: 40
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 12,
    color: '#292B4B'
  },
  emptyText: {
    color: '#999',
    marginTop: 5,
    textAlign: 'center'
  },
  bottomBar: {
    height: 75,
    backgroundColor: '#FFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: '#EEEEF4',
    paddingBottom: 8
  },
  tab: {
    alignItems: 'center',
    width: 85
  },
  tabText: {
    color: '#999',
    fontSize: 11,
    marginTop: 4
  },
  activeTab: {
    color: '#6257D9',
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 4
  },
  addCircle: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: '#6257D9',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -27
  },
  subHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25
  },
  backButton: {
    color: '#6257D9',
    fontWeight: 'bold',
    fontSize: 15
  },
  subTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#292B4B'
  },
  editText: {
    color: '#6257D9',
    fontWeight: 'bold'
  },
  inputLabel: {
    color: '#292B4B',
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 10,
    marginTop: 12
  },
  titleInput: {
    backgroundColor: '#FFF',
    borderRadius: 13,
    padding: 16,
    fontSize: 15
  },
  editorCategories: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  contentInput: {
    backgroundColor: '#FFF',
    borderRadius: 13,
    padding: 16,
    height: 220,
    fontSize: 15
  },
  saveButton: {
    backgroundColor: '#6257D9',
    borderRadius: 14,
    padding: 17,
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 30
  },
  saveButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16
  },
  detailCard: {
    borderRadius: 18,
    padding: 22,
    marginBottom: 25
  },
  detailTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#292B4B',
    marginVertical: 16
  },
  contentCard: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20
  },
  detailContent: {
    fontSize: 15,
    lineHeight: 27,
    color: '#55576B'
  },
  pinButton: {
    backgroundColor: '#E9E5FF',
    padding: 16,
    alignItems: 'center',
    borderRadius: 13,
    marginBottom: 12
  },
  pinText: {
    color: '#6257D9',
    fontWeight: 'bold'
  },
  editButton: {
    backgroundColor: '#DDEEFF',
    padding: 16,
    alignItems: 'center',
    borderRadius: 13,
    marginBottom: 12
  },
  editButtonText: {
    color: '#2563EB',
    fontWeight: 'bold'
  },
  deleteButton: {
    backgroundColor: '#FFE8E8',
    padding: 16,
    alignItems: 'center',
    borderRadius: 13
  },
  deleteText: {
    color: '#D94C4C',
    fontWeight: 'bold'
  },
  profileCard: {
    backgroundColor: '#E9E5FF',
    padding: 25,
    borderRadius: 18,
    alignItems: 'center',
    marginBottom: 30
  },
  profileName: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#292B4B',
    marginTop: 10
  },
  profileEmail: {
    color: '#777',
    marginTop: 5
  },
  settingItem: {
    backgroundColor: '#FFF',
    padding: 17,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10
  },
  settingTitle: {
    fontWeight: 'bold',
    color: '#292B4B'
  },
  settingValue: {
    color: '#999',
    fontSize: 12,
    marginTop: 4
  },
  clearButton: {
    backgroundColor: '#FFE8E8',
    padding: 16,
    alignItems: 'center',
    borderRadius: 13,
    marginTop: 15
  },
  footer: {
    color: '#999',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 25
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25
  },
  dialog: {
    width: '100%',
    backgroundColor: '#FFF',
    borderRadius: 18,
    padding: 22
  },
  dialogTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#292B4B',
    textAlign: 'center',
    marginBottom: 14
  },
  dialogMessage: {
    color: '#666',
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    marginBottom: 22
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  cancelDialogButton: {
    flex: 1,
    backgroundColor: '#E5E7EB',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginRight: 7
  },
  confirmDialogButton: {
    flex: 1,
    backgroundColor: '#DC2626',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginLeft: 7
  },
  cancelDialogText: {
    color: '#374151',
    fontWeight: 'bold'
  },
  confirmDialogText: {
    color: '#FFF',
    fontWeight: 'bold'
  },
  dialogButton: {
    backgroundColor: '#6257D9',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center'
  },
  dialogButtonText: {
    color: '#FFF',
    fontWeight: 'bold'
  }
});
