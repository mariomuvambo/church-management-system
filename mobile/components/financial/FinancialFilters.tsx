import React from "react";
import { View, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";

import Colors from "../../theme/colors";
import Radius from "../../theme/radius";
import Spacing from "../../theme/spacing";

type Props = {
    month:number;
    year:number;

    setMonth:(value:number)=>void;
    setYear:(value:number)=>void;
};

export default function FinancialFilters({

    month,
    year,
    setMonth,
    setYear,

}:Props){

    return(

        <View style={styles.container}>

            <Picker
                selectedValue={month}
                onValueChange={(v)=>setMonth(v)}
                style={styles.picker}
            >

                <Picker.Item label="Janeiro" value={1}/>
                <Picker.Item label="Fevereiro" value={2}/>
                <Picker.Item label="Março" value={3}/>
                <Picker.Item label="Abril" value={4}/>
                <Picker.Item label="Maio" value={5}/>
                <Picker.Item label="Junho" value={6}/>
                <Picker.Item label="Julho" value={7}/>
                <Picker.Item label="Agosto" value={8}/>
                <Picker.Item label="Setembro" value={9}/>
                <Picker.Item label="Outubro" value={10}/>
                <Picker.Item label="Novembro" value={11}/>
                <Picker.Item label="Dezembro" value={12}/>

            </Picker>

            <Picker

                selectedValue={year}

                onValueChange={(v)=>setYear(v)}

                style={styles.picker}

            >

                <Picker.Item label="2025" value={2025}/>
                <Picker.Item label="2026" value={2026}/>
                <Picker.Item label="2027" value={2027}/>

            </Picker>

        </View>

    );

}

const styles=StyleSheet.create({

container:{

marginBottom:Spacing.lg,

},

picker:{

backgroundColor:Colors.white,

borderRadius:Radius.lg,

marginBottom:12,

}

});