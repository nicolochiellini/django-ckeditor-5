'use strict';

const fs = require( 'fs' );
const path = require( 'path' );
const MiniCssExtractPlugin = require( 'mini-css-extract-plugin' );

const OUTPUT = path.resolve( __dirname, 'static/django_ckeditor_5/dist' );

/**
 * CKEditor 48+ no longer builds translations through webpack: the "ckeditor5" package ships one
 * UMD file per language that registers itself on window.CKEDITOR_TRANSLATIONS. widgets.py loads
 * dist/translations/<lang>.js after the bundle, so copy them there under that name.
 */
class CopyTranslationsPlugin {
    apply( compiler ) {
        compiler.hooks.afterEmit.tap( 'CopyTranslationsPlugin', () => {
            const source = path.join( path.dirname( require.resolve( 'ckeditor5/package.json' ) ), 'dist/translations' );
            const target = path.join( OUTPUT, 'translations' );

            fs.rmSync( target, { recursive: true, force: true } );
            fs.mkdirSync( target, { recursive: true } );

            for ( const file of fs.readdirSync( source ) ) {
                if ( file.endsWith( '.umd.js' ) ) {
                    fs.copyFileSync( path.join( source, file ), path.join( target, file.replace( /\.umd\.js$/, '.js' ) ) );
                }
            }
        } );
    }
}

module.exports = {
    entry: './static/django_ckeditor_5/app.js',
    output: {
        path: OUTPUT,
        filename: 'bundle.js'
    },

    plugins: [
        new MiniCssExtractPlugin( {
            filename: 'styles.css'
        } ),
        new CopyTranslationsPlugin()
    ],

    module: {
        rules: [
            {
                test: /\.css$/,

                use: [
                    MiniCssExtractPlugin.loader,
                    'css-loader'
                ]
            }
        ]
    },
    devtool: 'source-map',
    performance: { hints: false }
};
