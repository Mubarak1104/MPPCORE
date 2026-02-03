/*
Author: Arun
Date: 2-04-25
Description:
- For License view - Condition added to swtich to License view and mpp core
Ticket: MPPL- 170
*/
const path = require('path');
const { merge } = require('webpack-merge');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const ModuleFederationPlugin = require('webpack/lib/container/ModuleFederationPlugin');
const commonConfig = require('./webpack.common');
const PackageJson=require('../package.json');


const UserManagementdomain=process.env.REACT_UserManagement_PRODUCT_URL;
const ReportTemplatedomain=process.env.REACT_ReportTemplate_PRODUCT_URL;
const AuditTraildomain=process.env.REACT_AuditTrail_PRODUCT_URL;
const HelpDomain=process.env.REACT_HelpTemplate_PRODUCT_URL;
const LicenseManagementDomain=process.env.REACT_LicenseManagement_PRODUCT_URL;
const isRemote = process.env.REACT_REMOTE_APP === "true";
//  console.log("isRemote",isRemote);
const prodConfig={
    mode:'production',
    devServer: {
        historyApiFallback: {
          historyApiFallback: true,
        },
        client: {
          overlay: false,
        },
      },
    output:{
        path: path.resolve(__dirname,'../build'),
        filename:'[name].[contenthash].js'
    },
    plugins:[
        new ModuleFederationPlugin({
            name:  isRemote ? "LicenseManagementProduct" : "MPPCoreProject",
            remotes: {
                //cleaningLogProject: `cleaningLogProject@${domain}/remoteEntry.js`,
                 userManagementProject:`userManagementProject@${UserManagementdomain}/remoteEntry.js`,
                reportTemplateProduct:`reportTemplateProduct@${ReportTemplatedomain}/remoteEntry.js`,
                auditTrailProduct:`auditTrailProduct@${AuditTraildomain}/remoteEntry.js`,
                helpProduct:`helpProduct@${HelpDomain}/remoteEntry.js`,
                licenseManagementProduct:`LicenseManagementProduct@${LicenseManagementDomain}/remoteEntry.js`,
              }, 
            filename: 'remoteEntry.js',
            exposes: isRemote ?{
              './LicenseManagementApp': './src/ExposeLicenseView',
               }:{},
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
        //   new webpack.DefinePlugin({
        //       'process.env.NODE_ENV': JSON.stringify('development'), // or 'development'
        //     }),
    ]
}

module.exports = merge(commonConfig, prodConfig);