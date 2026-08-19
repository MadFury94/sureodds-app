<?php 
/** * Plugin Name: Bookstore
/**
 * Plugin Name: Bookstore
* Description: A plugin to manage books 
* Version: 1.0 * Author: Brian Azukaeme
 * Version: 1.0
 * Author: Brian Azukaeme
 */

if ( ! defined( 'ABSPATH' ) ) { exit; // Exit if accessed directly }

add_action( 'init', 'bookstore_register_book_post_type' ); function bookstore_register_book_post_type() { $args = array( 'labels' => array( 'name' => 'Books', 'singular_name' => 'Book', 'edit_item' => 'Edit Book', 'update_item' => 'Update Book', 'add_new_item' => 'Add New Book', 'new_item_name' => 'New Book Name', ), 'public' => true, 'has_archive' => true, 'show_in_rest' => true, 'supports' => array( 'title', 'editor', 'author', 'thumbnail', 'excerpt', 'custom-fields' ), ); register_post_type( 'book', $args ); } add_action( 'init', 'bookstore_register_genre_taxonomy' ); function bookstore_register_genre_taxonomy() { $args = array( 'labels' => array( 'name' => 'Genres', 'singular_name' => 'Genre', 'edit_item' => 'Edit Genre', 'update_item' => 'Update Genre', 'add_new_item' => 'Add New Genre', 'new_item_name' => 'New Genre Name', 'menu_name' => 'Genre', ), 'hierarchical' => true, 'has_archive' => true, 'rewrite' => array( 'slug' => 'genre' ), 'show_in_rest' => true, ); register_taxonomy( 'genre', 'book', $args ); } add_post_meta( 1, 'location', 'London' );
if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly
}

add_action( 'init', 'bookstore_register_post_type_and_taxonomy' );

function bookstore_register_post_type_and_taxonomy() {
	// Register Book post type
	register_post_type( 'book', array(
		'labels' => array(
			'name'          => 'Books',
			'singular_name' => 'Book',
			'edit_item'     => 'Edit Book',
			'update_item'   => 'Update Book',
			'add_new_item'  => 'Add New Book',
			'new_item_name' => 'New Book Name',
		),
		'public'       => true,
		'has_archive'  => true,
		'show_in_rest' => true,
		'supports'     => array( 'title', 'editor', 'author', 'thumbnail', 'excerpt', 'custom-fields' ),
	) );

	// Register Genre taxonomy
	register_taxonomy( 'genre', 'book', array(
		'labels' => array(
			'name'          => 'Genres',
			'singular_name' => 'Genre',
			'edit_item'     => 'Edit Genre',
			'update_item'   => 'Update Genre',
			'add_new_item'  => 'Add New Genre',
			'new_item_name' => 'New Genre Name',
			'menu_name'     => 'Genre',
		),
		'hierarchical' => true,
		'has_archive'  => true,
		'rewrite'      => array( 'slug' => 'genre' ),
		'show_in_rest' => true,
	) );
}
