import React from 'react';
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native';

type State = { hasError: boolean; error?: Error | null; info?: string };

export default class ErrorBoundary extends React.Component<{}, State> {
  constructor(props: {}) {
    super(props);
    this.state = { hasError: false, error: null, info: '' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Update state so the next render shows the fallback UI.
    this.setState({ hasError: true, error, info: info.componentStack });
    // Also log to console so it appears in the Expo logs.
    // eslint-disable-next-line no-console
    console.error('ErrorBoundary caught an error', error, info);
  }

  handleReload = () => {
    // Reload the web page (works in browser) or refresh the app.
    if (typeof window !== 'undefined' && window.location) {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>Something went wrong</Text>
          <ScrollView style={styles.scroll}>
            <Text style={styles.error}>{String(this.state.error)}</Text>
            <Text style={styles.stack}>{this.state.info}</Text>
          </ScrollView>
          <Button title="Reload" onPress={this.handleReload} />
        </View>
      );
    }

    return this.props.children as React.ReactElement;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff'
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12
  },
  scroll: {
    marginBottom: 12
  },
  error: {
    color: '#b00020',
    fontWeight: '700',
    marginBottom: 8
  },
  stack: {
    color: '#333'
  }
});
