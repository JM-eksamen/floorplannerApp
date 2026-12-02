import { View, Text } from "react-native";

export default function Project({ route }) {
    const { project } = route.params;

    return (
        <View>
            <Text>{project.title}</Text>
        </View>
    )
}
