<?php
require_once "WorkerNode.php";
require_once "Utils.php";

class MasterNode {
    private array $workers = [];
    private array $bookMap = [];

    public function __construct(int $numWorkers) {
        for ($i=0; $i<$numWorkers; $i++)
            $this->workers[] = new WorkerNode();
    }

    public function distribute(array $books): void {
        foreach ($books as $book) {
            $idx = crc32(strtolower($book->title)) % count($this->workers);
            $this->workers[$idx]->loadBooks([$book]);
            $this->bookMap[$book->id] = $book;
        }
    }

    public function search(string $type, string $key): array {
        $results = [];
        foreach ($this->bookMap as $book) {
            if (str_contains(
                Utils::normalize($book->{$type}),
                Utils::normalize($key)
            )) {
                $results[] = $book;
            }
        }
        return $results;
    }
}
