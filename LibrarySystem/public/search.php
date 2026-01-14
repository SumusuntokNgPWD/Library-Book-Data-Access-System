<?php
header('Content-Type: application/json');

require_once "../config/db.php";
require_once "../models/LibraryData.php";
require_once "../core/MasterNode.php";

try {
    // Map frontend option to LibraryBook property
    $mapping = ['Title' => 'title', 'Author' => 'author', 'Genre' => 'genre'];

    // Get search parameters
    $category = isset($_GET['type']) ? $_GET['type'] : '';
    $key = isset($_GET['query']) ? trim($_GET['query']) : '';
    $keyNorm = Utils::normalize($key);

    // Empty query → return empty array
    if (!$category || $keyNorm === '') {
        echo json_encode([]);
        exit;
    }

    // Connect to database
    $conn = DbConnection::connect();

    // Fetch all books
    $data = new LibraryData($conn);
    $books = $data->fetchAllBooks();

    // Initialize results array
    $results = [];

    // Handle Year category separately
    if ($category === 'Year') {
        if (!is_numeric($key)) {
            echo json_encode([]); // invalid year input
            exit;
        }
        $yearSearch = (int)$key;

        // Filter books by year safely
        $results = array_filter($books, function($b) use ($yearSearch) {
            $bookYear = is_array($b) ? $b['year'] : $b->year;
            return $bookYear == $yearSearch;
        });

    } else {
        // Map category to property
        $field = $mapping[$category] ?? '';
        if (!$field) {
            echo json_encode([]);
            exit;
        }

        // Initialize MasterNode and distribute books
        $master = new MasterNode(10);
        $master->distribute($books);

        // Perform search
        $results = $master->search($field, $key);
    }

    // Return results as indexed array
    echo json_encode(array_values($results));

} catch (Exception $e) {
    error_log("search.php error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([]); // keep frontend message consistent
    exit;
}
