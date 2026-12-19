import java.util.Set;
import java.util.HashSet;

class SetExample {
    public static void main(String[] args) {
        // Creating a HashSet
        Set<String> set = new HashSet<>();

        // Adding elements to the set
        set.add("apple");
        set.add("banana");
        set.add("orange");
        set.add("grape");
        set.add("banana"); // Adding a duplicate element

        // Printing the set
        System.out.println(set);

        // Checking if an element is present in the set
        boolean containsBanana = set.contains("banana");
        System.out.println("Contains banana? " + containsBanana);

        // Removing an element from the set
        set.remove("orange");
        System.out.println(set);

        // Iterating over the set
        for (String fruit : set) {
            System.out.println(fruit);
        }
    }
}




// javac EXP_1.4_Set.java
// java SetExample