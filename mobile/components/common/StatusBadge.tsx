import React from "react";
import { View, Text, StyleSheet } from "react-native";

import Colors from "../../theme/colors";
import Radius from "../../theme/radius";
import Spacing from "../../theme/spacing";

type Props={

    status:string;

};

export default function StatusBadge({

    status,

}:Props){

    const getColor=()=>{

        switch(status.toLowerCase()){

            case "confirmado":

                return{

                    background:"#dcfce7",

                    text:"#15803d",

                };

            case "pendente":

                return{

                    background:"#fef3c7",

                    text:"#b45309",

                };

            case "cancelado":

                return{

                    background:"#fee2e2",

                    text:"#dc2626",

                };

            default:

                return{

                    background:"#e2e8f0",

                    text:"#475569",

                };

        }

    };

    const colors=getColor();

    return(

        <View

            style={[

                styles.container,

                {

                    backgroundColor:colors.background,

                }

            ]}

        >

            <Text

                style={[

                    styles.text,

                    {

                        color:colors.text,

                    }

                ]}

            >

                {status}

            </Text>

        </View>

    );

}

const styles=StyleSheet.create({

container:{

paddingHorizontal:Spacing.md,

paddingVertical:6,

borderRadius:Radius.full,

alignSelf:"flex-start",

marginTop:Spacing.md,

},

text:{

fontWeight:"700",

}

});