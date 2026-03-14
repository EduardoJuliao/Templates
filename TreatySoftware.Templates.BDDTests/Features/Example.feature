Feature: Calculator

  Scenario: Adding two numbers
    Given I have entered 50 into the calculator
    And I have entered 70 into the calculator
    When I press add
    Then the result should be 120 on the screen

  Scenario Outline: Subtracting numbers
    Given I have entered <first> into the calculator
    And I have entered <second> into the calculator
    When I press subtract
    Then the result should be <result> on the screen

    Examples:
      | first | second | result |
      | 100   | 20     | 80     |
      | 50    | 25     | 25     |
