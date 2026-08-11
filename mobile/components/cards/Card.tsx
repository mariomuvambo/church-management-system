import {
    TouchableOpacity,
    View,
    StyleSheet,
} from "react-native";

import Colors from "../../theme/colors";
import Radius from "../../theme/radius";
import Spacing from "../../theme/spacing";


type Props = {

    children: React.ReactNode;

    onPress?:()=>void;

};


export default function Card({

    children,

    onPress,

}:Props){


    const Content = (

        <View style={styles.container}>

            {children}

        </View>

    );


    if(onPress){

        return (

            <TouchableOpacity

                activeOpacity={0.85}

                onPress={onPress}

            >

                {Content}

            </TouchableOpacity>

        );

    }


    return Content;


}


const styles = StyleSheet.create({

container:{


    backgroundColor:Colors.white,

    padding:Spacing.lg,

    borderRadius:Radius.lg,

    marginBottom:Spacing.md,


    shadowColor:"#000",

    shadowOpacity:0.08,

    shadowRadius:8,

    elevation:3,


}


});