import { SafeAreaView } from "react-native-safe-area-context";
import { View, StyleSheet } from "react-native";

import Colors from "../../theme/colors";
import Spacing from "../../theme/spacing";

type Props = {
    children: React.ReactNode;
};

export default function PageContainer({
    children,
}: Props) {

    return (

        <SafeAreaView
            edges={["top"]}
            style={styles.safeArea}
        >

            <View style={styles.container}>

                {children}

            </View>

        </SafeAreaView>

    );

}

const styles = StyleSheet.create({

safeArea:{

    flex:1,

    backgroundColor:Colors.background,

},

container:{

    flex:1,

    paddingHorizontal:Spacing.lg,

    paddingTop:Spacing.md,

}

});