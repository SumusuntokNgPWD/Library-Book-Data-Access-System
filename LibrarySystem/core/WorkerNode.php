<?php
class WorkerNode {
    private array $titleSorted = [];
    private array $authorSorted = [];
    private array $genreSorted = [];

    public function loadBooks(array $books): void {
        $this->titleSorted = $books;
        usort($this->titleSorted, fn($a,$b)=>strcasecmp($a->title,$b->title));

        $this->authorSorted = $books;
        usort($this->authorSorted, fn($a,$b)=>strcasecmp($a->author,$b->author));

        $this->genreSorted = $books;
        usort($this->genreSorted, fn($a,$b)=>strcasecmp($a->genre,$b->genre));
    }

    public function binarySearch(string $field, string $key): ?LibraryBook {
        $list = match($field) {
            "Title" => $this->titleSorted,
            "Author" => $this->authorSorted,
            "Genre" => $this->genreSorted,
            default => []
        };

        $low = 0; $high = count($list)-1;
        while ($low <= $high) {
            $mid = intdiv($low+$high,2);
            $val = strtolower($list[$mid]->{$field});
            $cmp = strcmp($val, strtolower($key));
            if ($cmp === 0) return $list[$mid];
            ($cmp < 0) ? $low++ : $high--;
        }
        return null;
    }
}
