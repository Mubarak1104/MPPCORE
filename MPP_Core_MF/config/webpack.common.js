//Implemeneted By Veen Ticket No 1746
const webpack = require('webpack');
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = webpack.container;
const dotenv = require('dotenv');

// Load .env file
const env = dotenv.config().parsed;

// Convert .env variables to DefinePlugin-compatible format
const envKeys = Object.keys(env).reduce((prev, next) => {
  prev[`process.env.${next}`] = JSON.stringify(env[next]);
  return prev;
}, {});

module.exports = {
    // devtool: eval,
  // output: {
  //   path
  //     : path.
  //       resolve
  //       (__dirname,
  //         'dist'
  //       ),
  //   filename
  //     :
  //     'bundle.js'
  //   ,
  //   publicPath
  //     :
  //     'auto'
  //   ,
  // },
  devServer: {
    historyApiFallback: true,
  },
 
  module: {

    rules: [
      {
        resolve: {
          extensions: ['.js', '.jsx', '.json'],
        },
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
      {
        test: /\.(png|jpe?g|gif|svg)$/i,
        use: [
          {
            loader: 'file-loader',
            options: {
              name: '[path][name].[ext]',
            },
          },
        ],
      },
      {
        test: /\.m?js$/,
        exclude: /node_modules/,
        resolve: {
          alias: {
            '@reducers': path.resolve(__dirname, 'src/reducers')
          }
        },
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-react', '@babel/preset-env'],
            plugins: ['@babel/plugin-transform-runtime'],
          },
        },
      },

    ],
  },
  // output: {
  //   path: path.resolve(__dirname, 'dist'),
  //   filename: 'bundle.js',
  // },
  plugins: [
    // new webpack.DefinePlugin({
    //   'process.env.NODE_ENV': JSON.stringify('development'), // or 'development'
    // }),
    new webpack.DefinePlugin(envKeys),
  ],
};
