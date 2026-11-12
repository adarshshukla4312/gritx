import json
import os
from pathlib import Path

# Target file paths
OUTPUT_DIR = Path(r"C:\GritX\evals\data")
OUTPUT_FILE = OUTPUT_DIR / "synthetic_labels.jsonl"
CATALOG_PATH = Path(r"C:\GritX\data\problems.json")

# Ensure directory exists
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Load catalog to verify
with open(CATALOG_PATH, "r", encoding="utf-8") as f:
    catalog = json.load(f)

catalog_id_map = {p["id"]: p for p in catalog}

SYNTHETIC_DATA = [
    # =========================================================================
    # TWO POINTERS (8 examples)
    # =========================================================================
    {
        "id": "syn-01",
        "split": "synthetic",
        "topic": "Two Pointers",
        "query": "Given an unsorted integer array, we need to find all unique triplets of elements that add up to exactly zero. An instructor explains: first sort the entire array, then iterate with a fixed first element, and for the remaining portion use two pointers converging from both ends, skipping duplicate numbers to prevent duplicate answers.",
        "expected": "lc-15",
        "acceptable": ["lc-16", "lc-18"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: 3Sum (exact zero sum) vs 4Sum vs 3Sum Closest. Solved with sorting + two-pointer sandwich scan and duplicate deduplication."
    },
    {
        "id": "syn-02",
        "split": "synthetic",
        "topic": "Two Pointers",
        "query": "We want to find all unique quadruplets of numbers in an array that sum up to an arbitrary target value. In lecture, the instructor shows how to extend the two-pointer technique by sorting first, using two nested loops to lock in the first two numbers, and then sweeping inward with left and right pointers, taking care of potential integer overflow and skipping identical adjacent numbers.",
        "expected": "lc-18",
        "acceptable": ["lc-15"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: 4Sum vs 3Sum. Extends two-pointer sweep to 4 numbers targeting an arbitrary target value with two nested fixed loops."
    },
    {
        "id": "syn-03",
        "split": "synthetic",
        "topic": "Two Pointers",
        "query": "Given an array of integers and a target sum, find three numbers such that their combined sum is as close as possible to the target, returning that sum rather than the indices or elements. The instructor demonstrates sorting the array and using two pointers, maintaining a running minimum absolute difference to track the closest sum seen.",
        "expected": "lc-16",
        "acceptable": ["lc-15"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: 3Sum Closest vs 3Sum. Optimization goal is minimizing |sum - target| rather than exact zero match."
    },
    {
        "id": "syn-04",
        "split": "synthetic",
        "topic": "Two Pointers",
        "query": "Given an array of size n, identify the single element that appears strictly more than n over 2 times. The instructor demonstrates Boyer-Moore voting algorithm: maintain a candidate and a counter; if the counter reaches zero, pick the current element as the new candidate, incrementing when matching and decrementing when differing.",
        "expected": "lc-169",
        "acceptable": ["lc-229"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Majority Element I (> n/2) vs Majority Element II (> n/3). Single candidate Boyer-Moore linear elimination."
    },
    {
        "id": "syn-05",
        "split": "synthetic",
        "topic": "Two Pointers",
        "query": "Find all elements in an integer array that appear strictly more than n over 3 times. The teacher emphasizes that there can be at most two such elements, so we must maintain two distinct candidate variables and two vote counters in an extended Boyer-Moore elimination pass, followed by a second verification pass over the array.",
        "expected": "lc-229",
        "acceptable": ["lc-169"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Majority Element II (> n/3) vs Majority Element I (> n/2). Extended Boyer-Moore tracking two simultaneous candidates."
    },
    {
        "id": "syn-06",
        "split": "synthetic",
        "topic": "Two Pointers",
        "query": "You are given vertical line segments positioned along the x-axis with specified heights. Choose two lines that together with the horizontal axis form a basin storing the greatest volume of liquid. The instructor shows starting with two pointers at the extreme ends and repeatedly moving inward the pointer pointing to the shorter vertical bar.",
        "expected": "lc-11",
        "acceptable": ["lc-42"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Container With Most Water: Greedy two pointers shrinking boundary from both ends, always advancing the shorter line."
    },
    {
        "id": "syn-07",
        "split": "synthetic",
        "topic": "Two Pointers",
        "query": "Given an elevation map represented by non-negative bars of width 1, calculate how much rainwater remains trapped between the bars after a storm. The teacher explains the optimal two-pointer approach: track left_max and right_max, always moving the pointer with the smaller boundary inward because the trapped water at that position is strictly bounded by that side's maximum.",
        "expected": "lc-42",
        "acceptable": ["lc-11"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Trapping Rain Water: Two pointers maintaining running prefix and suffix maximum heights to compute water column volumes."
    },
    {
        "id": "syn-08",
        "split": "synthetic",
        "topic": "Two Pointers",
        "query": "Given an array of integers that is already sorted in non-decreasing order, find two numbers that sum up to a specific target number using constant extra memory. The instructor shows initializing one pointer at index 0 and another at the end of the array, shifting left inward if the sum is too small or right inward if the sum exceeds the target.",
        "expected": "lc-167",
        "acceptable": ["lc-1"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Two Sum II: Two-pointer converging search on sorted array in O(1) auxiliary space."
    },

    # =========================================================================
    # SLIDING WINDOW (8 examples)
    # =========================================================================
    {
        "id": "syn-09",
        "split": "synthetic",
        "topic": "Sliding Window",
        "query": "Find the total number of continuous subarrays whose elements sum to a target value k. The instructor cautions: students frequently try a two-pointer sliding window, but because array values can be negative, expanding or shrinking the window is not monotonic; instead, keep a cumulative prefix sum and count occurrences using a hash table.",
        "expected": "lc-560",
        "acceptable": ["lc-152", "lc-53"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Subarray Sum Equals K vs Maximum Product Subarray / Sliding Window trap. Negative numbers invalidate sliding window monotonicity, requiring prefix sum frequencies."
    },
    {
        "id": "syn-10",
        "split": "synthetic",
        "topic": "Sliding Window",
        "query": "Given a string of characters, determine the length of the longest contiguous subsegment that contains no duplicate symbols. The instructor illustrates a dynamic sliding window: expand the right pointer adding characters into a set or hash map, and as soon as a duplicate is encountered, advance the left pointer until that duplicate character is removed.",
        "expected": "lc-3",
        "acceptable": ["lc-340", "lc-424"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Longest Substring Without Repeating Characters: Dynamic sliding window with hash set/map to enforce unique character constraint."
    },
    {
        "id": "syn-11",
        "split": "synthetic",
        "topic": "Sliding Window",
        "query": "Given two strings s and t, find the smallest contiguous substring in s that contains all the characters of t including their frequencies. In the lecture, the instructor tracks required character counts with a hash map, expands the right pointer until all characters are satisfied, and then contracts the left pointer to minimize the window while maintaining the valid condition.",
        "expected": "lc-76",
        "acceptable": ["lc-3"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Minimum Window Substring: Two-pointer sliding window with need/have frequency count maps to find minimal valid coverage window."
    },
    {
        "id": "syn-12",
        "split": "synthetic",
        "topic": "Sliding Window",
        "query": "You are given a string containing uppercase English letters and an integer k representing the maximum operations allowed where you can change any character into another. Find the length of the longest substring containing identical letters. The instructor explains sliding window with an invariant: window length minus the highest frequency character count must be at most k.",
        "expected": "lc-424",
        "acceptable": ["lc-3"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Longest Repeating Character Replacement: Sliding window maintaining invariant window_len - max_freq <= k."
    },
    {
        "id": "syn-13",
        "split": "synthetic",
        "topic": "Sliding Window",
        "query": "Given an array of positive integers and a positive target, find the minimal length of a contiguous subarray whose sum is greater than or equal to the target. The teacher shows how the positive-only constraint guarantees monotonicity: expand the window by adding elements to the right, and while the sum meets or exceeds target, record the window length and contract from the left.",
        "expected": "lc-209",
        "acceptable": ["lc-560"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Minimum Size Subarray Sum: Sliding window contract-on-valid approach valid because all array values are strictly positive."
    },
    {
        "id": "syn-14",
        "split": "synthetic",
        "topic": "Sliding Window",
        "query": "Given a text string and a shorter pattern string, locate all starting index positions where a rearrangement of the pattern string occurs inside the text. The instructor uses a fixed-size sliding window equal to the pattern length, comparing character frequency arrays as the window shifts right one step at a time.",
        "expected": "lc-438",
        "acceptable": ["lc-567"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Find All Anagrams in a String: Fixed-length sliding window tracking 26-char frequency differences."
    },
    {
        "id": "syn-15",
        "split": "synthetic",
        "topic": "Sliding Window",
        "query": "Given two strings s1 and s2, determine whether s2 contains a contiguous segment that is an exact permutation of s1. The instructor explains tracking 26-letter frequency tables using a fixed-width window of length equal to s1 across s2, updating character matches incrementally on each step.",
        "expected": "lc-567",
        "acceptable": ["lc-438"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Permutation In String: Fixed-size sliding window checking character count equality for substring permutation."
    },
    {
        "id": "syn-16",
        "split": "synthetic",
        "topic": "Sliding Window",
        "query": "Given a binary array and an integer k, find the maximum number of consecutive ones you can obtain if you are allowed to flip at most k zeros to ones. The instructor frames this as finding the longest subarray containing at most k zeros using a variable sliding window that contracts when zero count exceeds k.",
        "expected": "lc-1004",
        "acceptable": ["lc-424"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Max Consecutive Ones III: Variable-size sliding window maintaining at most k zeros."
    },

    # =========================================================================
    # BINARY SEARCH (8 examples)
    # =========================================================================
    {
        "id": "syn-17",
        "split": "synthetic",
        "topic": "Binary Search",
        "query": "An array sorted in ascending order of distinct values has been shifted cyclically at some unknown pivot index. Given a target value, find its position in O(log n) time. The instructor explains: at any midpoint, either the left half or the right half is guaranteed to be strictly sorted; identify which half is sorted and check if target falls within its range to discard the other half.",
        "expected": "lc-33",
        "acceptable": ["lc-81", "lc-153"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Search in Rotated Sorted Array I (distinct) vs II (duplicates). Strictly sorted half identification guarantees O(log n)."
    },
    {
        "id": "syn-18",
        "split": "synthetic",
        "topic": "Binary Search",
        "query": "Look up a target value in a sorted sequence that was cyclically shifted at an unknown breakpoint, but now the sequence can contain duplicate elements. The teacher highlights the edge case where the left, middle, and right values are identical, making it impossible to determine which half is ordered; we must shrink the search boundary by incrementing low and decrementing high, degrading worst-case to O(n).",
        "expected": "lc-81",
        "acceptable": ["lc-33"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Search in Rotated Sorted Array II (duplicates) vs I (distinct). nums[low] == nums[mid] == nums[high] forces boundary trimming."
    },
    {
        "id": "syn-19",
        "split": "synthetic",
        "topic": "Binary Search",
        "query": "A sorted array of unique integers has been cyclically shifted between 1 and n times. Find the smallest element in the array in logarithmic time. In the lecture, the instructor compares the midpoint element with the rightmost boundary: if mid is greater than high, the inflection point lies to the right; otherwise, it lies at mid or to the left.",
        "expected": "lc-153",
        "acceptable": ["lc-33"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Find Minimum in Rotated Sorted Array: Binary search comparing nums[mid] to nums[high] to home in on the rotation inflection pivot."
    },
    {
        "id": "syn-20",
        "split": "synthetic",
        "topic": "Binary Search",
        "query": "You are given an m by n grid of integers where each row is sorted from left to right, and the first integer of each row is strictly greater than the last integer of the preceding row. The instructor explains treating the entire grid as a flattened virtual 1D array of length m times n, mapping index mid back to row mid // n and column mid % n to perform logarithmic lookup.",
        "expected": "lc-74",
        "acceptable": ["lc-1901"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Search a 2D Matrix: Standard binary search treating 2D row-monotonic matrix as a virtual 1D array via coordinate mapping."
    },
    {
        "id": "syn-21",
        "split": "synthetic",
        "topic": "Binary Search",
        "query": "An array of numbers has adjacent elements that are never equal. A value is considered a local crest if it is strictly greater than its immediate neighbors. Find the index of any crest in O(log n) time. The instructor explains: compare nums[mid] with nums[mid + 1]; if mid is smaller, an upward slope guarantees a crest exists on the right; if mid is greater, a crest exists on the left or at mid.",
        "expected": "lc-162",
        "acceptable": ["lc-1901"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Find Peak Element: Binary search on gradient slope (nums[mid] < nums[mid+1]) to locate a local peak in O(log n)."
    },
    {
        "id": "syn-22",
        "split": "synthetic",
        "topic": "Binary Search",
        "query": "Piles of fruit are lined up, and a supervisor will return in h hours. We want to find the minimum integer consumption speed per hour such that all fruit is finished within the allotted hours. The instructor introduces binary search on the answer space: the search range is between 1 and the maximum pile size, and for any candidate speed, a helper calculates the total ceiling hours required.",
        "expected": "lc-875",
        "acceptable": [],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Koko Eating Bananas: Binary search on monotonic answer domain [1, max_val] checking feasibility predicate."
    },
    {
        "id": "syn-23",
        "split": "synthetic",
        "topic": "Binary Search",
        "query": "Given a non-decreasing sorted array of integers, locate both the starting index and ending index where a target element appears, running in O(log n) time. The instructor conducts two separate logarithmic passes: one finding the lower bound (continuing left when match is found) and another finding the upper bound (continuing right when match is found).",
        "expected": "lc-34",
        "acceptable": ["lc-35"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Find First and Last Position of Element in Sorted Array: Dual binary search passes finding first occurrence and last occurrence boundaries."
    },
    {
        "id": "syn-24",
        "split": "synthetic",
        "topic": "Binary Search",
        "query": "Given a sorted array of distinct integers and a target value, return the index if target is found, or the index position where it would be placed to maintain order. The instructor emphasizes that when the binary search loop terminates without a match, the low pointer naturally points to the insertion index.",
        "expected": "lc-35",
        "acceptable": ["lc-34"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Search Insert Position: Canonical lower bound binary search where the low pointer identifies the insertion index upon termination."
    },

    # =========================================================================
    # TREES (8 examples)
    # =========================================================================
    {
        "id": "syn-25",
        "split": "synthetic",
        "topic": "Trees",
        "query": "Given the root of a hierarchical branching node structure, return the values of its nodes tier by tier from top to bottom, grouping values at each depth into separate lists from left to right. The instructor explains using a queue initialized with the root, measuring queue length at the start of each step to process exactly one tier at a time.",
        "expected": "lc-102",
        "acceptable": ["lc-103"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Binary Tree Level Order Traversal (uniform left-to-right) vs Zigzag Level Order (alternating). Breadth-first level batching with queue size."
    },
    {
        "id": "syn-26",
        "split": "synthetic",
        "topic": "Trees",
        "query": "Traverse a hierarchical binary node structure level by level, but alternate the direction of values at each tier: left-to-right for the first level, right-to-left for the second level, and so on. The instructor shows using a double-ended queue or a boolean direction flag inverted after every tier to reverse the order of elements pushed into the tier buffer.",
        "expected": "lc-103",
        "acceptable": ["lc-102"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Binary Tree Zigzag Level Order vs standard Level Order. Alternates traversal direction across consecutive tree tiers."
    },
    {
        "id": "syn-27",
        "split": "synthetic",
        "topic": "Trees",
        "query": "Given an arbitrary binary tree where nodes have no ordering property, find the deepest node that has both target nodes p and q as descendants. In lecture, the instructor presents post-order recursion: if the current node matches p or q return it; recursively search left and right subtrees; if both left and right return non-null, the current node is the shared ancestor.",
        "expected": "lc-236",
        "acceptable": ["lc-235"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Lowest Common Ancestor of Binary Tree (arbitrary) vs LCA of BST (ordered). Recursive post-order DFS checking if both subtrees yield targets."
    },
    {
        "id": "syn-28",
        "split": "synthetic",
        "topic": "Trees",
        "query": "Given a binary tree where every node's left subtree contains smaller values and right subtree contains larger values, find the lowest node that is an ancestor to two given nodes p and q. The teacher explains: exploit the binary search ordering property; if both targets are smaller than current node, walk left; if both are larger, walk right; the first node where paths diverge is the answer.",
        "expected": "lc-235",
        "acceptable": ["lc-236"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Lowest Common Ancestor of BST vs Binary Tree. Uses BST order property to navigate directly without visiting unrelated subtrees."
    },
    {
        "id": "syn-29",
        "split": "synthetic",
        "topic": "Trees",
        "query": "Determine whether a given binary tree is a valid hierarchical search structure where every node's left descendants are strictly less and right descendants are strictly greater. The instructor warns against only checking parent-child pairs; you must pass down a valid open interval (low, high) from the root, verifying each node's value falls strictly within the inherited bounds.",
        "expected": "lc-98",
        "acceptable": [],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Validate Binary Search Tree: DFS passing down valid boundary interval (min_val, max_val) to prevent subtree inversions."
    },
    {
        "id": "syn-30",
        "split": "synthetic",
        "topic": "Trees",
        "query": "In a binary tree where nodes contain arbitrary integer values that can be negative, find the maximum sum of any non-empty path connecting nodes, where a path can start and end at any node without revisiting nodes. The instructor explains bottom-up recursion: compute max contribution from left and right child (clamped to 0), update a global maximum with left + right + node.val, and return node.val + max(left, right) to the parent.",
        "expected": "lc-124",
        "acceptable": ["lc-543"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Binary Tree Maximum Path Sum: Post-order DFS clamping negative sub-paths to zero and calculating max arch sum through each node."
    },
    {
        "id": "syn-31",
        "split": "synthetic",
        "topic": "Trees",
        "query": "Given the root of a binary tree, compute the length of the longest path between any two nodes in the tree, which may or may not pass through the root. The instructor explains post-order depth calculation: at each node, the longest path curving through that node is left height plus right height, while the node returns 1 plus the maximum child height to its parent.",
        "expected": "lc-543",
        "acceptable": ["lc-124", "lc-104"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Diameter of Binary Tree: Post-order traversal computing left_height + right_height while returning node depth."
    },
    {
        "id": "syn-32",
        "split": "synthetic",
        "topic": "Trees",
        "query": "Given a binary tree root, transform the tree into its mirror image so that every node's left child becomes its right child and vice versa. The instructor demonstrates: recursively traverse the tree, swap the left and right pointers of the current node, and recurse on both subtrees.",
        "expected": "lc-226",
        "acceptable": [],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Invert Binary Tree: Tree mirror inversion recursively swapping left and right child pointers at every node."
    },

    # =========================================================================
    # GRAPHS (8 examples)
    # =========================================================================
    {
        "id": "syn-33",
        "split": "synthetic",
        "topic": "Graphs",
        "query": "There are a total of n academic classes you have to take, labeled from 0 to n - 1. You are given a list of prerequisite pairs [a, b] meaning you must take class b before taking class a. Determine if it is possible to finish all classes. The instructor explains this models a directed graph: classes can be completed if and only if there are no directed cycles, which we can check using Kahn's in-degree BFS or three-color DFS.",
        "expected": "lc-207",
        "acceptable": ["lc-210"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Course Schedule I (cycle detection / feasibility) vs Course Schedule II (full topological order). Returns boolean possibility."
    },
    {
        "id": "syn-34",
        "split": "synthetic",
        "topic": "Graphs",
        "query": "Given prerequisite dependencies between academic classes, find a valid sequential order in which all classes can be completed. If completing all classes is impossible, return an empty list. The instructor shows Kahn's algorithm: calculate in-degrees for all vertices, push nodes with zero in-degree to a queue, and iteratively append dequeued nodes to an ordering while decrementing neighbor in-degrees.",
        "expected": "lc-210",
        "acceptable": ["lc-207"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Course Schedule II (returns vertex ordering) vs Course Schedule I (boolean cycle detection). Full topological sort via Kahn's BFS."
    },
    {
        "id": "syn-35",
        "split": "synthetic",
        "topic": "Graphs",
        "query": "Given a 2D grid of '1's representing land and '0's representing water, count how many distinct disconnected landmasses exist, where a landmass is formed by horizontally or vertically adjacent land cells. The teacher explains iterating through each cell in the grid, and whenever an unvisited land cell is encountered, increment the counter and launch a BFS or DFS flood-fill sinking all connected land to water.",
        "expected": "lc-200",
        "acceptable": ["lc-695"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Number of Islands (counting clusters) vs Max Area of Island (measuring largest cluster size). 2D grid flood fill connected components."
    },
    {
        "id": "syn-36",
        "split": "synthetic",
        "topic": "Graphs",
        "query": "You are given a binary matrix where 1 represents land and 0 represents water. Find the maximum area of a connected landmass, defined as the number of cells in the largest 4-directionally connected cluster of 1s. The instructor explains: instead of just counting clusters, our recursive flood-fill function must return the cell count of the component (1 + area of all four neighbors), updating a running global maximum.",
        "expected": "lc-695",
        "acceptable": ["lc-200"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Max Area of Island vs Number of Islands. Returns the size of the largest connected landmass rather than total island count."
    },
    {
        "id": "syn-37",
        "split": "synthetic",
        "topic": "Graphs",
        "query": "You are given an m x n grid where cells contain fresh fruit (1), spoiled fruit (2), or empty space (0). Every minute, any fresh fruit adjacent 4-directionally to spoiled fruit becomes rotten. Find the minimum minutes until no fresh fruit remains, or -1 if impossible. The instructor explains multi-source BFS: enqueue all initially spoiled fruits simultaneously with timestamp 0 and expand outward level by level.",
        "expected": "lc-994",
        "acceptable": ["lc-200"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Rotting Oranges: Multi-source breadth-first search on a grid to compute simultaneous propagation time."
    },
    {
        "id": "syn-38",
        "split": "synthetic",
        "topic": "Graphs",
        "query": "Given a reference to a node in a connected undirected graph where each node contains an integer value and a list of neighbors, return a deep copy of the entire network. The teacher emphasizes using a hash map that maps each original node pointer to its newly allocated copy, preventing infinite loops on cycles during DFS or BFS traversal.",
        "expected": "lc-133",
        "acceptable": [],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Clone Graph: Deep clone of cyclic undirected graph using node pointer hash map during DFS/BFS traversal."
    },
    {
        "id": "syn-39",
        "split": "synthetic",
        "topic": "Graphs",
        "query": "An m by n matrix of heights borders two different oceanic bodies: the top and left borders touch the first ocean, while the bottom and right touch the second ocean. Rainwater flows to adjacent cells with equal or lower elevation. Find all coordinate cells from which water can drain into both oceans. The instructor teaches reverse traversal: start BFS/DFS from the oceanic boundaries inward, moving only to equal or higher elevations.",
        "expected": "lc-417",
        "acceptable": ["lc-200"],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Pacific Atlantic Water Flow: Reverse multi-source BFS/DFS from matrix boundaries to identify reachable intersections."
    },
    {
        "id": "syn-40",
        "split": "synthetic",
        "topic": "Graphs",
        "query": "Given a begin word, an end word, and a dictionary vocabulary list, find the shortest transformation sequence length such that each adjacent pair of words differs by exactly one letter, and every intermediate word belongs to the dictionary. The instructor models this as finding the shortest path in an unweighted graph, applying breadth-first search with wildcard character substitutions.",
        "expected": "lc-127",
        "acceptable": [],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Word Ladder: Shortest path in unweighted word substitution graph via breadth-first search."
    },

    # =========================================================================
    # DYNAMIC PROGRAMMING (10 examples)
    # =========================================================================
    {
        "id": "syn-41",
        "split": "synthetic",
        "topic": "Dynamic Programming",
        "query": "You are planning to steal money from residences lined up along a straight street. Each house contains a certain amount of cash, but the only constraint stopping you is that adjacent houses have connected security alarms that will alert the police if two neighboring residences are broken into on the same night. Find the maximum money you can take without alerting the police.",
        "expected": "lc-198",
        "acceptable": ["lc-213"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: House Robber I (linear street) vs House Robber II (circular street). Linear recurrence dp[i] = max(dp[i-1], dp[i-2] + nums[i])."
    },
    {
        "id": "syn-42",
        "split": "synthetic",
        "topic": "Dynamic Programming",
        "query": "Now consider that the residences along the street are arranged in a circular loop, so the first residence is directly adjacent to the last residence. Just like before, security systems are triggered if two adjacent residences are broken into on the same night. The instructor explains we break the cycle into two linear subproblems: either rob from index 0 to n-2, or from index 1 to n-1, and take the maximum of both runs.",
        "expected": "lc-213",
        "acceptable": ["lc-198"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: House Robber II (circular street) vs House Robber I (linear street). Solves two linear DP instances: [0..n-2] and [1..n-1]."
    },
    {
        "id": "syn-43",
        "split": "synthetic",
        "topic": "Dynamic Programming",
        "query": "You are given an integer array where each position denotes your maximum forward reach from that index. Starting at the first index, determine if you are able to reach the last index. The instructor explains maintaining a running variable farthest_reachable_index: as you iterate through the array, if the current index is greater than the farthest reach, return false; otherwise update farthest with i + nums[i].",
        "expected": "lc-55",
        "acceptable": ["lc-45"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Jump Game I (reachability boolean) vs Jump Game II (minimum jumps). Greedily tracks the maximum forward boundary."
    },
    {
        "id": "syn-44",
        "split": "synthetic",
        "topic": "Dynamic Programming",
        "query": "Given an array of non-negative integers where each element represents your maximum step capacity from that spot, find the minimum number of leaps required to reach the last index, assuming you can always reach it. The instructor demonstrates a greedy BFS-level approach: maintain current_leap_end and next_farthest; when the iteration hits current_leap_end, increment the leap counter and update the boundary to next_farthest.",
        "expected": "lc-45",
        "acceptable": ["lc-55"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Jump Game II (minimum jump count) vs Jump Game I (reachability). BFS-style greedy interval expansion."
    },
    {
        "id": "syn-45",
        "split": "synthetic",
        "topic": "Dynamic Programming",
        "query": "Given an integer array, find a contiguous subarray that has the largest multiplication product of its elements. The instructor explains that a standard Kadane's pass fails because multiplying two negative numbers can produce a large positive result; therefore, at each index we must maintain both the minimum and maximum running products, swapping them whenever the current number is negative.",
        "expected": "lc-152",
        "acceptable": ["lc-53", "lc-560"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Maximum Product Subarray vs Subarray Sum Equals K. Dynamic programming tracking dual min and max products to handle negative multiplication flips."
    },
    {
        "id": "syn-46",
        "split": "synthetic",
        "topic": "Dynamic Programming",
        "query": "You are given an array where prices[i] is the price of an asset on the i-th day. You want to maximize your profit by choosing a single day to purchase one unit and choosing a different day in the future to sell that unit. The instructor explains tracking the minimum purchase price seen so far and calculating the potential profit on each day, keeping the maximum overall profit.",
        "expected": "lc-121",
        "acceptable": ["lc-122", "lc-309"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Stock I (single transaction) vs Stock II (unlimited) vs Stock with Cooldown. Single pass tracking min_price and max_profit."
    },
    {
        "id": "syn-47",
        "split": "synthetic",
        "topic": "Dynamic Programming",
        "query": "You are given daily asset prices and you may complete as many buy and sell transactions as you like, though you cannot hold more than one unit simultaneously. The instructor explains that because you can sell and rebuy on consecutive days, the maximum overall profit simply equals the sum of all positive price differences between adjacent trading days.",
        "expected": "lc-122",
        "acceptable": ["lc-121", "lc-309"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Stock II (unlimited transactions) vs Stock I (single) vs Stock with Cooldown. Sums all positive incremental day-over-day price increases."
    },
    {
        "id": "syn-48",
        "split": "synthetic",
        "topic": "Dynamic Programming",
        "query": "You are trading an asset across days with unlimited transactions, but with a restriction: after you sell your asset, you cannot buy again on the next day, meaning there is a mandatory one-day rest period. The teacher introduces a finite state machine with three states: holding, sold with cooldown, and resting/ready to buy, updating transitions day by day.",
        "expected": "lc-309",
        "acceptable": ["lc-122"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Stock with Cooldown vs Stock I vs Stock II. Finite state machine DP tracking held, sold, and rest states."
    },
    {
        "id": "syn-49",
        "split": "synthetic",
        "topic": "Dynamic Programming",
        "query": "Given an array of distinct coin denominations and a target monetary amount, calculate the fewest number of coins needed to make up that amount, returning -1 if it cannot be formed. In lecture, the instructor writes the bottom-up recurrence: dp[i] is the minimum of 1 + dp[i - c] across all coin denominations c, initialized to infinity.",
        "expected": "lc-322",
        "acceptable": ["lc-518"],
        "in_catalog": True,
        "variant_trap": True,
        "notes": "Variant trap: Coin Change (minimum coins) vs Coin Change II (total combinations). Unbounded knapsack dynamic programming minimizing coin count."
    },
    {
        "id": "syn-50",
        "split": "synthetic",
        "topic": "Dynamic Programming",
        "query": "Given an integer array, find the length of the longest strictly increasing sub-sequence of numbers that does not need to be contiguous. The instructor first shows the O(n^2) dynamic programming solution where dp[i] is the max length ending at index i, and then introduces the optimal O(n log n) patience sorting approach using binary search to replace elements in a tails array.",
        "expected": "lc-300",
        "acceptable": [],
        "in_catalog": True,
        "variant_trap": False,
        "notes": "Longest Increasing Subsequence: O(n^2) DP or O(n log n) patience sorting with binary search."
    }
]

print(f"Total examples to write: {len(SYNTHETIC_DATA)}")

# Validation checks
errors = []
topic_counts = {}
variant_trap_count = 0

for idx, item in enumerate(SYNTHETIC_DATA, 1):
    expected_id = item["id"]
    if expected_id != f"syn-{idx:02d}":
        errors.append(f"Item {idx} has ID {expected_id}, expected syn-{idx:02d}")
    
    # Check catalog
    target_id = item["expected"]
    if target_id not in catalog_id_map:
        errors.append(f"Item {expected_id}: expected ID {target_id} not in catalog")
    
    for acc in item.get("acceptable", []):
        if acc not in catalog_id_map:
            errors.append(f"Item {expected_id}: acceptable ID {acc} not in catalog")
            
    # Check required fields
    for field in ["id", "split", "topic", "query", "expected", "acceptable", "in_catalog", "variant_trap", "notes"]:
        if field not in item:
            errors.append(f"Item {expected_id} missing field {field}")
            
    if item["split"] != "synthetic":
        errors.append(f"Item {expected_id} split is not 'synthetic'")
        
    if item["in_catalog"] is not True:
        errors.append(f"Item {expected_id} in_catalog must be True")
        
    # Check title giveaway
    catalog_title = catalog_id_map[target_id]["title"].lower()
    # Normalize title and query
    q_lower = item["query"].lower()
    if catalog_title in q_lower:
        errors.append(f"Item {expected_id} has title giveaway: '{catalog_title}' in query")

    # Counts
    t = item["topic"]
    topic_counts[t] = topic_counts.get(t, 0) + 1
    if item["variant_trap"]:
        variant_trap_count += 1

if errors:
    print("VALIDATION ERRORS:")
    for err in errors:
        print(" -", err)
    raise ValueError(f"Validation failed with {len(errors)} errors")
else:
    print("ALL VALIDATION CHECKS PASSED!")

print("\nTopic Breakdown:")
for t, c in topic_counts.items():
    print(f"  {t:20s}: {c} examples")
print(f"Total: {sum(topic_counts.values())} examples")
print(f"Variant traps: {variant_trap_count} examples")

# Write to JSONL
with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
    for item in SYNTHETIC_DATA:
        f.write(json.dumps(item, ensure_ascii=False) + "\n")

print(f"\nSuccessfully wrote {len(SYNTHETIC_DATA)} items to {OUTPUT_FILE}")
