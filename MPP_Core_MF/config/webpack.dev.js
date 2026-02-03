//Implemeneted By Veen Ticket No 1746
const { merge } = require('webpack-merge');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const ModuleFederationPlugin = require('webpack/lib/container/ModuleFederationPlugin');
const commonConfig = require('./webpack.common');
const PackageJson=require('../package.json');


const UserManagementDomain=process.env.REACT_UserManagement_PRODUCT_URL;
const ReportTemplatedomain=process.env.REACT_ReportTemplate_PRODUCT_URL;
const AuditTraildomain=process.env.REACT_AuditTrail_PRODUCT_URL;
const HelpDomain=process.env.REACT_HelpTemplate_PRODUCT_URL;
const LicenseManagementDomain=process.env.REACT_LicenseManagement_PRODUCT_URL;
const isRemote = process.env.REACT_REMOTE_APP === "true";
const devConfig = {
  mode: 'development',
  devtool: 'cheap-module-source-map',
  devServer: {
    port: isRemote ? 3010 : 3004,
    // client: {
    //   overlay: false,
    // },
      historyApiFallback: true,
   
    // headers: {
    //  'Access-Control-Allow-Origin': '*', // Allow all origins for development
    //   'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
    //   'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization',
    // },
  },
  plugins: [
    new ModuleFederationPlugin({
      name: isRemote ? "LicenseManagementProduct" : "MPPCoreProject",
      filename: 'remoteEntry.js',
      exposes: isRemote ?{
     './LicenseManagementApp': './src/ExposeLicenseView',
      }:{},
      remotes: {
        //cleaningLogProject: `cleaningLogProject@${domain}/remoteEntry.js`,
        userManagementProject:`userManagementProject@${UserManagementDomain}/remoteEntry.js`,
        reportTemplateProduct:`reportTemplateProduct@${ReportTemplatedomain}/remoteEntry.js`,
        auditTrailProduct:`auditTrailProduct@${AuditTraildomain}/remoteEntry.js`,
        helpProduct:`helpProduct@${HelpDomain}/remoteEntry.js`,
        licenseManagementProduct:`LicenseManagementProduct@${LicenseManagementDomain}/remoteEntry.js`,
        //cleaningLogProject: 'cleaningLogProject@http://localhost:3003/remoteEntry.js',
      }, 
      
      shared: {
        react: {
          singleton: true,
          requiredVersion: '18.3.1', 
          eager: true,
          // Replace with the actual version used across your apps
      },
      'react-dom': {
          singleton: true,
          requiredVersion: '18.3.1',
          eager: true,
      },
      'react-router-dom': { 
        singleton: true, 
        eager: true, 
        requiredVersion: PackageJson.dependencies['react-router-dom'] 
      },

      '@emotion/react': {
          singleton: true,
          requiredVersion: PackageJson.dependencies['@emotion/react'],
           eager: true, // Avoid eager consumption unless necessary
          //  strictVersion: true, // Enforce exact version matching
        },
        '@emotion/styled': {
          singleton: true,
          requiredVersion: PackageJson.dependencies['@emotion/styled'],
          eager: true,
          // strictVersion: true,
        },
    },
    }),
    new HtmlWebpackPlugin({
      template: './public/index.html',
    }),
    // new webpack.DefinePlugin({
    //     'process.env.NODE_ENV': JSON.stringify('development'), // or 'development'
    //   }),
  ],
};

module.exports = merge(commonConfig, devConfig);