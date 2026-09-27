import React from "react";
import { View, StyleSheet } from "react-native";

type Props={

children:React.ReactNode;

};

export default function DashboardGrid({

children,

}:Props){

return(

<View style={styles.container}>

{children}

</View>

);

}

const styles=StyleSheet.create({

container:{

flexDirection:"row",

flexWrap:"wrap",

justifyContent:"space-between",

}

});