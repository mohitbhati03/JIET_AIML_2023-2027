import java.util.HashMap;
import java.util.Map;

class MapExample {
    public static void main(String[] args) {
        // Create a map of String keys and Integer values
        Map<String, Integer> map = new HashMap<>();

        // Add key-value pairs to the map
        map.put("John", 25);
        map.put("Mary", 30);
        map.put("Bob", 20);

        // Print the map
        System.out.println(map);

        // Get the value associated with a key
        int johnAge = map.get("John");
        System.out.println("John's age: " + johnAge);

        // Remove a key-value pair
        map.remove("Bob");

        // Print the map after removing a key-value pair
        System.out.println(map);

        // Check if the map contains a key
        boolean containsMary = map.containsKey("Mary");
        System.out.println("Does map contain key 'Mary'? " + containsMary);

        // Check if the map contains a value
        boolean containsAge25 = map.containsValue(25);
        System.out.println("Does map contain value 25? " + containsAge25);
    }
}


// javac EXP_1.5_Map.java
// java MapExample