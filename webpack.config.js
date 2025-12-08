const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');

// Custom plugin to fix React Navigation module resolution
class FixReactNavigationImportsPlugin {
  apply(compiler) {
    compiler.hooks.normalModuleFactory.tap('FixReactNavigationImportsPlugin', (nmf) => {
      nmf.hooks.beforeResolve.tap('FixReactNavigationImportsPlugin', (data) => {
        if (
          data.context &&
          data.context.includes('@react-navigation') &&
          data.request &&
          data.request.startsWith('./') &&
          !data.request.endsWith('.js') &&
          !data.request.endsWith('.mjs')
        ) {
          // Add .js extension to relative imports
          data.request = `${data.request}.js`;
        }
      });
    });
  }
}

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';
  
  return {
  entry: ['./src/utils/webPolyfills.js', './index.web.js'],
  mode: argv.mode || 'development',
  devtool: 'cheap-module-source-map',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.js',
    publicPath: '/',
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx|ts|tsx)$/,
        exclude: /node_modules\/(?!(@expo|expo-))/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              '@babel/preset-env',
              '@babel/preset-react',
              '@babel/preset-typescript',
            ],
          },
        },
      },
      {
        test: /\.(png|jpe?g|gif|svg)$/,
        type: 'asset/resource',
      },
      {
        test: /\.ttf$/,
        type: 'asset/resource',
      },
    ],
  },
  resolve: {
    alias: {
      'react-native$': 'react-native-web',
      'react-native-vector-icons/Ionicons': path.resolve(__dirname, 'src/utils/iconPolyfill.js'),
      'react-native-track-player': path.resolve(__dirname, 'src/utils/webPolyfills.js'),
      'react-native-audio-recorder-player': path.resolve(__dirname, 'src/utils/webPolyfills.js'),
      'react-native-permissions': path.resolve(__dirname, 'src/utils/webPolyfills.js'),
      '@react-native-async-storage/async-storage': path.resolve(__dirname, 'src/utils/webPolyfills.js'),
      '@react-native-google-signin/google-signin': path.resolve(__dirname, 'src/utils/webPolyfills.js'),
      'react-native-keychain': path.resolve(__dirname, 'src/utils/webPolyfills.js'),
      'react-native-config': path.resolve(__dirname, 'src/utils/webPolyfills.js'),
      './App': path.resolve(__dirname, 'App.web.tsx'),
      // Stub React Navigation modules for web
      '@react-navigation/native': path.resolve(__dirname, 'src/utils/navigationStub.js'),
      '@react-navigation/bottom-tabs': path.resolve(__dirname, 'src/utils/navigationStub.js'),
      '@react-navigation/native-stack': path.resolve(__dirname, 'src/utils/navigationStub.js'),
    },
    extensions: ['.web.js', '.web.ts', '.web.tsx', '.js', '.ts', '.tsx', '.json'],
    fallback: {
      "crypto": false,
      "stream": false,
      "buffer": false,
      "util": false,
      "assert": false,
      "http": false,
      "https": false,
      "os": false,
      "url": false,
      "zlib": false,
    },
    fullySpecified: false,
    // Ensure webpack can resolve modules in node_modules without extensions
    modules: ['node_modules'],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './public/index.html',
      inject: true,
    }),
    new FixReactNavigationImportsPlugin(),
    // Replace React Navigation modules with stubs (including subpaths)
    new webpack.NormalModuleReplacementPlugin(
      /^@react-navigation\/native/,
      path.resolve(__dirname, 'src/utils/navigationStub.js')
    ),
    new webpack.NormalModuleReplacementPlugin(
      /^@react-navigation\/bottom-tabs/,
      path.resolve(__dirname, 'src/utils/navigationStub.js')
    ),
    new webpack.NormalModuleReplacementPlugin(
      /^@react-navigation\/native-stack/,
      path.resolve(__dirname, 'src/utils/navigationStub.js')
    ),
    new webpack.DefinePlugin({
      __DEV__: JSON.stringify(!isProduction),
      'process.env.NODE_ENV': JSON.stringify(isProduction ? 'production' : 'development'),
      'process.platform': JSON.stringify('web'),
    }),
    new webpack.ProvidePlugin({
      process: 'process/browser',
    }),
  ],
  devServer: {
    static: {
      directory: path.join(__dirname, 'public'),
    },
    compress: true,
    port: 3000,
    hot: true,
    historyApiFallback: true,
    client: {
      logging: 'warn',
      overlay: {
        errors: true,
        warnings: false,
      },
    },
  },
  ignoreWarnings: [
    {
      module: /react-native/,
    },
    {
      message: /Failed to parse source map/,
    },
    {
      message: /Can't resolve/,
    },
  ],
  };
}; 