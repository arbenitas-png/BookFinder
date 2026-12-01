
import React, { useState, useEffect, useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Keyboard,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';

const API = 'https://openlibrary.org';

export default function App() {
  const [query, setQuery] = useState('dune');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);
  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  const searchBooks = useCallback(async (searchTerm = 'dune') => {
    const term = searchTerm.trim();

    if (!term) {
      setBooks([]);
      setError('');
      return;
    }

    Keyboard.dismiss();
    setLoading(true);
    setError('');

    try {
      const url = `${API}/search.json?q=${encodeURIComponent(term)}&limit=20`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('Could not connect to the book service.');
      }

      const data = await response.json();
      setBooks(data.docs || []);
    } catch (err) {
      setError(
        err.message ||
        'Something went wrong. Check your internet connection.'
      );
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    searchBooks('dune');
  }, [searchBooks]);

  const openBook = async (book) => {
    setSelectedBook(book);
    setDetails(null);
    setDetailsError('');
    setDetailsLoading(true);

    try {
      if (!book.key) {
        throw new Error('Book details are not available.');
      }

      const response = await fetch(`${API}${book.key}.json`);

      if (!response.ok) {
        throw new Error('Could not load book details.');
      }

      const data = await response.json();
      setDetails(data);
    } catch (err) {
      setDetailsError(err.message);
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedBook(null);
    setDetails(null);
    setDetailsError('');
  };

  const renderBook = ({ item }) => {
    const cover = item.cover_i
      ? `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg`
      : null;

    return (
      <Pressable
        style={styles.bookCard}
        onPress={() => openBook(item)}
      >
        {cover ? (
          <Image source={{ uri: cover }} style={styles.cover} />
        ) : (
          <View style={[styles.cover, styles.noCover]}>
            <Text style={styles.noCoverText}>No cover</Text>
          </View>
        )}

        <View style={styles.bookInfo}>
          <Text style={styles.bookTitle} numberOfLines={2}>
            {item.title || 'Untitled'}
          </Text>

          <Text style={styles.author} numberOfLines={2}>
            {item.author_name?.join(', ') || 'Author not available'}
          </Text>

          <Text style={styles.year}>
            {item.first_publish_year
              ? `First published: ${item.first_publish_year}`
              : 'Publication year unavailable'}
          </Text>

          <Text style={styles.viewDetails}>
            View details  ›
          </Text>
        </View>
      </Pressable>
    );
  };

  const description = details?.description;

  const descriptionText =
    typeof description === 'string'
      ? description
      : description?.value || 'A description is not available for this book.';

  if (selectedBook) {
    const cover = selectedBook.cover_i
      ? `https://covers.openlibrary.org/b/id/${selectedBook.cover_i}-L.jpg`
      : null;

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.detailHeader}>
          <Pressable onPress={closeDetails}>
            <Text style={styles.backButton}>‹</Text>
          </Pressable>

          <Text style={styles.headerTitle}>Book Details</Text>
        </View>

        <ScrollView contentContainerStyle={styles.detailContent}>
          {cover ? (
            <Image source={{ uri: cover }} style={styles.detailCover} />
          ) : (
            <View style={[styles.detailCover, styles.noCover]}>
              <Text style={styles.noCoverText}>No cover</Text>
            </View>
          )}

          <Text style={styles.detailTitle}>
            {selectedBook.title || 'Untitled'}
          </Text>

          <Text style={styles.detailAuthor}>
            {selectedBook.author_name?.join(', ') || 'Author not available'}
          </Text>

          <View style={styles.infoPanel}>
            <Text style={styles.infoLabel}>First published</Text>
            <Text style={styles.infoValue}>
              {selectedBook.first_publish_year || 'Not available'}
            </Text>

            <Text style={styles.infoLabel}>Editions</Text>
            <Text style={styles.infoValue}>
              {selectedBook.edition_count ?? 'Not available'}
            </Text>

            <Text style={styles.infoLabel}>Subjects</Text>
            <Text style={styles.infoValue}>
              {selectedBook.subject?.slice(0, 5).join(', ') || 'Not available'}
            </Text>
          </View>

          <Text style={styles.sectionTitle}>About this book</Text>

          {detailsLoading ? (
            <ActivityIndicator size="large" color="#5367D5" />
          ) : detailsError ? (
            <Text style={styles.description}>{detailsError}</Text>
          ) : (
            <Text style={styles.description}>{descriptionText}</Text>
          )}

          <Text style={styles.source}>
            Information provided by Open Library.
          </Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>BookFinder</Text>
        <Text style={styles.subtitle}>Find your next great read</Text>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Search books or authors..."
          placeholderTextColor="#8A8FA3"
          returnKeyType="search"
          onSubmitEditing={() => searchBooks(query)}
          accessibilityLabel="Search books"
        />

        <Pressable
          style={styles.searchButton}
          onPress={() => searchBooks(query)}
        >
          <Text style={styles.searchButtonText}>Search</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color="#5367D5" />
          <Text style={styles.stateText}>Searching for books...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerState}>
          <Text style={styles.stateTitle}>Something went wrong</Text>
          <Text style={styles.stateText}>{error}</Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => searchBooks(query)}
          >
            <Text style={styles.searchButtonText}>Try again</Text>
          </Pressable>
        </View>
      ) : books.length === 0 ? (
        <View style={styles.centerState}>
          <Text style={styles.stateTitle}>No books found</Text>
          <Text style={styles.stateText}>
            Try another title or keyword.
          </Text>
        </View>
      ) : (
        <>
          <Text style={styles.resultsHeading}>
            Search results ({books.length})
          </Text>

          <FlatList
            data={books}
            keyExtractor={(item, index) => item.key || String(index)}
            renderItem={renderBook}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
          />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8FC'
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16
  },
  logo: {
    fontSize: 30,
    fontWeight: '800',
    color: '#25315C'
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    color: '#737B94'
  },
  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 14,
    gap: 8
  },
  searchInput: {
    flex: 1,
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E1E5F0',
    color: '#25315C'
  },
  searchButton: {
    backgroundColor: '#5367D5',
    borderRadius: 12,
    paddingHorizontal: 17,
    justifyContent: 'center',
    alignItems: 'center'
  },
  searchButtonText: {
    color: '#FFFFFF',
    fontWeight: '700'
  },
  resultsHeading: {
    marginHorizontal: 18,
    marginBottom: 8,
    fontSize: 15,
    fontWeight: '700',
    color: '#25315C'
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24
  },
  bookCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 11,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: '#E9ECF4'
  },
  cover: {
    width: 76,
    height: 108,
    borderRadius: 7,
    backgroundColor: '#E9ECF4'
  },
  noCover: {
    justifyContent: 'center',
    alignItems: 'center'
  },
  noCoverText: {
    color: '#737B94',
    fontSize: 12
  },
  bookInfo: {
    flex: 1,
    paddingLeft: 13,
    justifyContent: 'center'
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#25315C'
  },
  author: {
    marginTop: 6,
    color: '#59627B',
    fontSize: 13
  },
  year: {
    marginTop: 5,
    color: '#81889B',
    fontSize: 12
  },
  viewDetails: {
    marginTop: 8,
    color: '#5367D5',
    fontWeight: '700',
    fontSize: 12
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28
  },
  stateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#25315C',
    textAlign: 'center'
  },
  stateText: {
    marginTop: 9,
    color: '#737B94',
    textAlign: 'center',
    lineHeight: 21
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: '#5367D5',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 12
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: '#F7F8FC',
    borderBottomWidth: 1,
    borderBottomColor: '#E1E5F0'
  },
  backButton: {
    fontSize: 35,
    color: '#25315C',
    marginRight: 18
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#25315C'
  },
  detailContent: {
    alignItems: 'center',
    padding: 20,
    paddingBottom: 35
  },
  detailCover: {
    width: 155,
    height: 225,
    borderRadius: 10,
    backgroundColor: '#E9ECF4'
  },
  detailTitle: {
    marginTop: 20,
    fontSize: 23,
    fontWeight: '800',
    color: '#25315C',
    textAlign: 'center'
  },
  detailAuthor: {
    marginTop: 7,
    fontSize: 15,
    color: '#68718A',
    textAlign: 'center'
  },
  infoPanel: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginTop: 22,
    borderWidth: 1,
    borderColor: '#E9ECF4'
  },
  infoLabel: {
    color: '#858CA0',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 7
  },
  infoValue: {
    color: '#25315C',
    fontSize: 14,
    marginTop: 3,
    lineHeight: 20
  },
  sectionTitle: {
    alignSelf: 'flex-start',
    marginTop: 22,
    marginBottom: 8,
    color: '#25315C',
    fontSize: 18,
    fontWeight: '800'
  },
  description: {
    alignSelf: 'flex-start',
    color: '#59627B',
    fontSize: 14,
    lineHeight: 22
  },
  source: {
    marginTop: 22,
    color: '#9299AA',
    fontSize: 11
  }
});
