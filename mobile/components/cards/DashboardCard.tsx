import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function DashboardCard({

    title,
    value,
    icon,
    color="#2563eb",

}:any){

    return(

        <View style={styles.card}>

            <Ionicons
                name={icon}
                size={22}
                color={color}
            />

            <Text style={styles.title}>
                {title}
            </Text>

            <Text
                style={[
                    styles.value,
                    {color}
                ]}
            >
                {value}
            </Text>

        </View>

    );

}

const styles=StyleSheet.create({

card:{
    width:"48%",
    backgroundColor:"#fff",
    padding:18,
    borderRadius:18,
    marginBottom:15,

    shadowColor:"#000",
    shadowOpacity:0.08,
    shadowRadius:8,
    elevation:4,
},

title:{
    marginTop:10,
    color:"#64748b",
    fontSize:15,
},

value:{
    marginTop:6,
    fontWeight:"bold",
    fontSize:22,
}

});