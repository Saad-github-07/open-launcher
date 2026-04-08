import React, { useRef, useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  SafeAreaView, 
  PanResponder, 
  Dimensions,
  TouchableOpacity,
  StatusBar,
  ImageBackground
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { mockApps } from './src/mockApps';

const { height } = Dimensions.get('window');
const ALPHABET = ['★', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];

const letterIndices = {};
ALPHABET.forEach(letter => {
  if (letter === '★') {
    letterIndices[letter] = 0; // Scroll to top
  } else {
    const index = mockApps.findIndex(app => app.name.startsWith(letter));
    if (index !== -1) {
      letterIndices[letter] = index;
    }
  }
});

export default function App() {
  const flatListRef = useRef(null);
  const [activeLetter, setActiveLetter] = useState(null);
  const alphabetContainerRef = useRef(null);

  const handleLetterMap = (pageY) => {
    alphabetContainerRef.current?.measure((x, y, width, h, pageX, absY) => {
      const relativeY = pageY - absY;
      const letterHeight = h / ALPHABET.length;
      let index = Math.floor(relativeY / letterHeight);
      
      if (index < 0) index = 0;
      if (index >= ALPHABET.length) index = ALPHABET.length - 1;

      const letter = ALPHABET[index];
      setActiveLetter(letter);

      if (letterIndices[letter] !== undefined && flatListRef.current) {
        flatListRef.current.scrollToIndex({
          index: letterIndices[letter],
          animated: true,
          viewPosition: 0 
        });
      }
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        handleLetterMap(evt.nativeEvent.pageY);
      },
      onPanResponderMove: (evt) => {
        handleLetterMap(evt.nativeEvent.pageY);
      },
      onPanResponderRelease: () => {
        setActiveLetter(null);
      },
    })
  ).current;

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.appItem} activeOpacity={0.7}>
      <View style={styles.iconPlaceholder}>
        <Feather name={item.icon || 'box'} size={22} color="#1c1613" />
      </View>
      <Text style={styles.appName}>{item.name}</Text>
    </TouchableOpacity>
  );

  return (
    <ImageBackground 
      source={require('./assets/wallpaper.png')} 
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
        
        {/* Header / Top Widget Space */}
        <View style={styles.header}>
          <Text style={styles.timeText}>
            {new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(' AM', '').replace(' PM', '')}
          </Text>
          <Text style={styles.dateText}>
            {new Date().toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
          </Text>
        </View>

        <View style={styles.mainContent}>
          {/* Apps List */}
          <FlatList
            ref={flatListRef}
            data={mockApps}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            getItemLayout={(data, index) => (
              { length: 65, offset: 65 * index, index }
            )}
          />

          {/* Right Alphabet Scroller */}
          <View 
            style={styles.alphabetContainer} 
            ref={alphabetContainerRef}
            {...panResponder.panHandlers}
          >
            {ALPHABET.map((letter) => (
              <View key={letter} style={styles.letterWrapper}>
                <Text style={[
                  styles.letterText, 
                  activeLetter === letter && styles.activeLetterText
                ]}>
                  {letter}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Floating Action Button */}
        <TouchableOpacity style={styles.fab} activeOpacity={0.8}>
          <Feather name="plus" size={28} color="#000" />
        </TouchableOpacity>

        {/* Floating Active Letter Display */}
        {activeLetter && (
          <View style={styles.activeLetterBubble}>
            <Text style={styles.activeLetterBubbleText}>{activeLetter}</Text>
          </View>
        )}
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: { flex: 1, width: '100%', height: '100%' },
  container: { flex: 1 },
  header: { paddingHorizontal: 36, paddingTop: 80, paddingBottom: 25 },
  timeText: { color: '#1c1613', fontSize: 56, fontWeight: '300', letterSpacing: 1.5, fontFamily: 'sans-serif-medium' },
  dateText: { color: '#3e2e28', fontSize: 18, fontWeight: '400', marginTop: 4 },
  mainContent: { flex: 1, flexDirection: 'row' },
  listContent: { paddingHorizontal: 36, paddingBottom: 120 },
  appItem: { flexDirection: 'row', alignItems: 'center', height: 65 },
  iconPlaceholder: { width: 45, height: 45, borderRadius: 14, backgroundColor: 'transparent', borderWidth: 1.5, borderColor: '#1c1613', justifyContent: 'center', alignItems: 'center', marginRight: 20 },
  appName: { color: '#1c1613', fontSize: 20, fontWeight: '500', fontFamily: 'sans-serif-medium' },
  alphabetContainer: { width: 35, justifyContent: 'space-between', paddingVertical: 10, marginRight: 10 },
  letterWrapper: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  letterText: { color: '#1c1613', fontSize: 12, fontWeight: '600' },
  activeLetterText: { color: '#000000', fontSize: 18, fontWeight: 'bold' },
  fab: { position: 'absolute', bottom: 40, right: 40, width: 65, height: 65, borderRadius: 35, backgroundColor: '#ffeaeaea', justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5 },
  activeLetterBubble: { position: 'absolute', right: 70, top: '45%', width: 60, height: 60, borderRadius: 30, backgroundColor: '#ffeaeaea', justifyContent: 'center', alignItems: 'center', elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4 },
  activeLetterBubbleText: { color: '#1c1613', fontSize: 28, fontWeight: '600' }
});
