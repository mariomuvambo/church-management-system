import Card from "../cards/Card";
import InfoRow from "../common/InfoRow";
import { Text, StyleSheet } from "react-native";
type Props = {
  expense: any;
};

export default function ExpenseItem({
  expense,
}: Props) {
  return (
   <Card>

    <Text style={styles.title}>
        {expense.description}
    </Text>

    <InfoRow
        icon="calendar"
        text={expense.expense_date}
    />

    <InfoRow
        icon="cash"
        text={`${expense.amount} MT`}
        color="#dc2626"
    />

</Card>
  );
}
const styles = StyleSheet.create({

    title:{
        fontSize:17,
        fontWeight:"700",
        marginBottom:10,
    },

});